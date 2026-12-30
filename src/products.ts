export const PRODUCT_CONFIG = {
  tumbler: { label: 'Tumbler', priceLabel: '£18.00' },
  'steel-bottle': { label: 'Steel Bottle', priceLabel: '£10.00' },
  'slim-bottle': { label: 'Slim Bottle', priceLabel: '£15.00' },
} as const;

export type ProductType = keyof typeof PRODUCT_CONFIG;
export type BottleProduct = Exclude<ProductType, 'tumbler'>;
