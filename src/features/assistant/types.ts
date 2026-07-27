import type { Product } from '@/shared/types';

export type AssistantIntent =
  | 'find'
  | 'compare'
  | 'recommend'
  | 'question'
  | 'cart'
  | 'general';

export type ContentBlock =
  | {
      type: 'markdown';
      content: string;
    }
  | {
      type: 'products';
      title?: string;
      productIds: string[];
    }
  | {
      type: 'comparison';
      title?: string;
      productIds: string[];
      attributes: string[];
    }
  | {
      type: 'recommendations';
      title?: string;
      items: Array<{ productId: string; reason: string }>;
    };

export type ChatRole = 'user' | 'assistant' | 'system';

export type MessageStatus = 'pending' | 'streaming' | 'complete' | 'error';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  blocks: ContentBlock[];
  createdAt: string;
  status: MessageStatus;
  intent?: AssistantIntent;
}

export interface ConversationSummary {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
  messageCount: number;
}

export interface Conversation extends ConversationSummary {
  messages: ChatMessage[];
}

export interface AssistantChatRequest {
  message: string;
  conversationId?: string;
  cartProductIds?: string[];
}

export interface AssistantChatResponse {
  conversationId: string;
  message: ChatMessage;
  title?: string;
}

export type StreamEvent =
  | { type: 'token'; content: string }
  | { type: 'blocks'; blocks: ContentBlock[] }
  | { type: 'meta'; conversationId: string; messageId: string; intent?: AssistantIntent; title?: string }
  | { type: 'done' }
  | { type: 'error'; message: string };

export interface SuggestedPrompt {
  id: string;
  label: string;
  prompt: string;
  intent: AssistantIntent;
}

export interface ProductLookupMap {
  [productId: string]: Product;
}
