/**
 * Novalith Labs — brand identity constants
 * Shared across NovaCart, NovaFlow, and NovaHire.
 */

export const COMPANY = {
  name: 'Novalith Labs',
  legalName: 'Novalith Labs, Inc.',
  shortName: 'Novalith',
  tagline: 'Software with crystalline clarity.',
  domain: 'novalith.app',
} as const;

export type ProductId = 'novacart' | 'novaflow' | 'novahire' | 'novalith';

export interface ProductIdentity {
  id: ProductId;
  name: string;
  tagline: string;
  description: string;
}

export const PRODUCTS: Record<ProductId, ProductIdentity> = {
  novalith: {
    id: 'novalith',
    name: 'Novalith Labs',
    tagline: 'Software with crystalline clarity.',
    description: 'The company behind NovaCart, NovaFlow, and NovaHire.',
  },
  novacart: {
    id: 'novacart',
    name: 'NovaCart',
    tagline: 'Commerce, refined.',
    description: 'Premium eCommerce for modern brands.',
  },
  novaflow: {
    id: 'novaflow',
    name: 'NovaFlow',
    tagline: 'Work that moves.',
    description: 'Workflow automation for high-performing teams.',
  },
  novahire: {
    id: 'novahire',
    name: 'NovaHire',
    tagline: 'Hiring without friction.',
    description: 'Recruiting software for deliberate teams.',
  },
} as const;

/** Active product for this frontend package */
export const ACTIVE_PRODUCT: ProductId = 'novacart';
