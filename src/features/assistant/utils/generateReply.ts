import type { Product } from '@/shared/types';
import type {
  AssistantChatRequest,
  AssistantIntent,
  ChatMessage,
  ContentBlock,
  SuggestedPrompt,
} from '../types';

const createId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    id: 'find-outerwear',
    label: 'Find outerwear under $250',
    prompt: 'Find outerwear under $250',
    intent: 'find',
  },
  {
    id: 'compare-sneakers',
    label: 'Compare Trail Knit vs Ridge Boot',
    prompt: 'Compare the Trail Knit Sneaker and the Ridge Hiking Boot',
    intent: 'compare',
  },
  {
    id: 'recommend-desk',
    label: 'Recommend desk essentials',
    prompt: 'Recommend products for a calm workspace',
    intent: 'recommend',
  },
  {
    id: 'ask-merino',
    label: 'Ask about the Merino Overshirt',
    prompt: 'Tell me about the Merino Overshirt — fabric, fit, and who it is for',
    intent: 'question',
  },
  {
    id: 'cart-complete',
    label: 'Complete my cart',
    prompt: 'What should I add to finish my cart?',
    intent: 'cart',
  },
];

const detectIntent = (message: string): AssistantIntent => {
  const text = message.toLowerCase();
  if (/\b(compare|vs|versus|difference)\b/.test(text)) return 'compare';
  if (/\b(cart|basket|checkout|complete my order)\b/.test(text)) return 'cart';
  if (/\b(recommend|suggest|gift|for me|ideas)\b/.test(text)) return 'recommend';
  if (/\b(find|show|search|under|looking for|browse)\b/.test(text)) return 'find';
  if (/\b(tell me|what is|how|fabric|fit|details|about)\b/.test(text)) {
    return 'question';
  }
  return 'general';
};

const scoreProduct = (product: Product, query: string): number => {
  const haystack = [
    product.name,
    product.shortDescription,
    product.description,
    ...product.tags,
  ]
    .join(' ')
    .toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 2)
    .reduce((score, token) => (haystack.includes(token) ? score + 1 : score), 0);
};

const extractPriceCap = (message: string): number | undefined => {
  const match = message.match(/under\s*\$?\s*(\d+)/i);
  return match ? Number(match[1]) : undefined;
};

const findProducts = (products: Product[], message: string): Product[] => {
  const priceCap = extractPriceCap(message);
  const scored = products
    .map((product) => ({ product, score: scoreProduct(product, message) }))
    .filter(({ product, score }) => {
      if (priceCap != null && product.price > priceCap) return false;
      return score > 0 || /outerwear|jacket|desk|home|sneaker|boot|apparel|tote|lamp/i.test(message);
    })
    .sort((a, b) => b.score - a.score || Number(b.product.featured) - Number(a.product.featured));

  if (scored.length > 0) {
    return scored.slice(0, 4).map((entry) => entry.product);
  }

  let fallback = [...products];
  if (priceCap != null) {
    fallback = fallback.filter((p) => p.price <= priceCap);
  }
  if (/outerwear|jacket|shell/i.test(message)) {
    fallback = fallback.filter((p) =>
      /jacket|shell|overshirt|hoodie/i.test(p.name + p.tags.join(' ')),
    );
  }
  if (/desk|workspace|lamp|home/i.test(message)) {
    fallback = fallback.filter((p) =>
      /desk|lamp|tray|coffee|home/i.test(p.name + p.tags.join(' ')),
    );
  }
  return fallback.sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 4);
};

const findByNameHints = (products: Product[], message: string): Product[] => {
  const hints = [
    'merino overshirt',
    'trail knit',
    'ridge hiking',
    'storm shell',
    'arc desk',
    'weekend tote',
    'contour soft',
    'studio knit',
    'linen trouser',
    'wool field',
    'ceramic pour',
    'walnut catchall',
  ];

  const matched = products.filter((product) => {
    const name = product.name.toLowerCase();
    return (
      message.toLowerCase().includes(name) ||
      hints.some(
        (hint) =>
          message.toLowerCase().includes(hint) &&
          name.includes(hint.split(' ')[0]),
      )
    );
  });

  return matched;
};

const buildComparisonMarkdown = (products: Product[]): string => {
  if (products.length < 2) {
    return 'I need at least two products to compare. Try naming two items from the catalog.';
  }

  const [a, b] = products;
  return [
    `### ${a.name} vs ${b.name}`,
    '',
    'Here is a focused side-by-side so you can choose faster:',
    '',
    `- **${a.name}** sits at **$${a.price}** with a **${a.rating}** rating.`,
    `- **${b.name}** sits at **$${b.price}** with a **${b.rating}** rating.`,
    '',
    a.price <= b.price
      ? `If you want the lighter spend, start with **${a.name}**.`
      : `If you want the lighter spend, start with **${b.name}**.`,
  ].join('\n');
};

const buildQuestionAnswer = (product: Product): string =>
  [
    `### ${product.name}`,
    '',
    product.shortDescription,
    '',
    product.description,
    '',
    `**Price:** $${product.price}${product.compareAtPrice ? ` ~~$${product.compareAtPrice}~~` : ''}`,
    `**Rating:** ${product.rating}/5 from ${product.reviewCount} reviews`,
    `**Stock:** ${product.stock > 0 ? `${product.stock} available` : 'Currently sold out'}`,
    '',
    product.tags.length
      ? `**Tags:** ${product.tags.map((tag) => `\`${tag}\``).join(' ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

export interface GenerateAssistantOptions {
  products: Product[];
  request: AssistantChatRequest;
}

export interface GeneratedAssistantReply {
  intent: AssistantIntent;
  content: string;
  blocks: ContentBlock[];
  title: string;
}

export function generateAssistantReply({
  products,
  request,
}: GenerateAssistantOptions): GeneratedAssistantReply {
  const intent = detectIntent(request.message);
  const cartIds = request.cartProductIds || [];

  if (intent === 'compare') {
    let picks = findByNameHints(products, request.message);
    if (picks.length < 2) {
      picks = findProducts(products, request.message).slice(0, 2);
    }
    if (picks.length < 2) {
      picks = products.filter((p) => p.featured).slice(0, 2);
    }
    picks = picks.slice(0, 3);

    return {
      intent,
      title: 'Product comparison',
      content: buildComparisonMarkdown(picks),
      blocks: [
        {
          type: 'comparison',
          title: 'Quick comparison',
          productIds: picks.map((p) => p.id),
          attributes: ['price', 'rating', 'stock', 'category'],
        },
        {
          type: 'products',
          title: 'Compared products',
          productIds: picks.map((p) => p.id),
        },
      ],
    };
  }

  if (intent === 'cart') {
    const inCart = products.filter((p) => cartIds.includes(p.id));
    const cartCategoryIds = new Set(inCart.map((p) => p.categoryId));
    const suggestions = products
      .filter((p) => !cartIds.includes(p.id))
      .filter((p) => (inCart.length ? !cartCategoryIds.has(p.categoryId) || p.featured : p.featured))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);

    const intro =
      inCart.length > 0
        ? `You already have **${inCart.length}** item${inCart.length === 1 ? '' : 's'} in the cart. Here are complementary picks that round out the order without feeling random.`
        : 'Your cart is empty, so I pulled a starter set of high-rated essentials you can add in one pass.';

    return {
      intent,
      title: 'Cart recommendations',
      content: [
        '### Complete the cart',
        '',
        intro,
        '',
        ...suggestions.map(
          (item, index) =>
            `${index + 1}. **${item.name}** — ${item.shortDescription} ($${item.price})`,
        ),
      ].join('\n'),
      blocks: [
        {
          type: 'recommendations',
          title: 'Suggested add-ons',
          items: suggestions.map((item) => ({
            productId: item.id,
            reason:
              inCart.length > 0
                ? 'Pairs well with what is already in your cart'
                : 'Strong starter pick based on rating and versatility',
          })),
        },
      ],
    };
  }

  if (intent === 'question') {
    const match =
      findByNameHints(products, request.message)[0] ||
      findProducts(products, request.message)[0] ||
      products.find((p) => p.featured) ||
      products[0];

    return {
      intent,
      title: match.name,
      content: buildQuestionAnswer(match),
      blocks: [
        {
          type: 'products',
          title: 'Product',
          productIds: [match.id],
        },
      ],
    };
  }

  if (intent === 'recommend' || intent === 'find') {
    const picks = findProducts(products, request.message);
    const heading = intent === 'recommend' ? 'Recommendations' : 'Matching products';
    const lead =
      intent === 'recommend'
        ? 'I narrowed the catalog to pieces that fit your brief:'
        : 'Here is what matched your search:';

    return {
      intent,
      title: heading,
      content: [
        `### ${heading}`,
        '',
        lead,
        '',
        ...picks.map(
          (item, index) =>
            `${index + 1}. **${item.name}** — $${item.price} · ${item.rating}★ · ${item.shortDescription}`,
        ),
      ].join('\n'),
      blocks: [
        intent === 'recommend'
          ? {
              type: 'recommendations',
              title: 'Recommended for you',
              items: picks.map((item) => ({
                productId: item.id,
                reason: item.featured
                  ? 'Featured edit with strong reviews'
                  : 'Fits your request based on tags and description',
              })),
            }
          : {
              type: 'products',
              title: 'Results',
              productIds: picks.map((p) => p.id),
            },
      ],
    };
  }

  const featured = products.filter((p) => p.featured).slice(0, 3);
  return {
    intent: 'general',
    title: 'Shopping help',
    content: [
      '### How I can help',
      '',
      'Ask me to **find products**, **compare two items**, **explain a product**, **recommend a set**, or **complete your cart**.',
      '',
      'Try one of the prompts below, or describe what you need in plain language.',
    ].join('\n'),
    blocks: [
      {
        type: 'products',
        title: 'Popular right now',
        productIds: featured.map((p) => p.id),
      },
    ],
  };
}

export function createUserMessage(content: string): ChatMessage {
  return {
    id: createId('user'),
    role: 'user',
    content,
    blocks: [],
    createdAt: new Date().toISOString(),
    status: 'complete',
  };
}

export function createAssistantPlaceholder(): ChatMessage {
  return {
    id: createId('assistant'),
    role: 'assistant',
    content: '',
    blocks: [],
    createdAt: new Date().toISOString(),
    status: 'streaming',
  };
}

export function titleFromMessage(message: string): string {
  const cleaned = message.trim().replace(/\s+/g, ' ');
  return cleaned.length > 42 ? `${cleaned.slice(0, 41)}…` : cleaned || 'New chat';
}

export { createId };
