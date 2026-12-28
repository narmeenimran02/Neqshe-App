export const PRODUCT_CONFIG = {
  tumbler: { label: 'tumbler', priceLabel: '£18.00', unitAmount: 1800 },
  bottle: { label: 'bottle', priceLabel: '£15.00', unitAmount: 1500 },
} as const;

export type ProductType = keyof typeof PRODUCT_CONFIG;
