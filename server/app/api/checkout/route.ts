import Stripe from 'stripe';

const TUMBLER_DESIGN_NAMES: Record<string, string> = {
  'beautiful-soul': 'Beautiful Soul Tartan Plaid',
  'great-things': 'Sage and Sunshine Motivational',
  'not-perfect': 'Sweetheart Diamond',
  teaching: 'Heart Confetti',
  'stronger-storm': 'Purple Fierce & Graceful',
  luke: 'Dynamic Football Player',
  christine: 'Pastel Heart Teacher',
  carrie: 'Strong Woman - You Are Beautiful Collection',
  'alice-kindness': 'Kindness Heart Vine',
  'alice-positive': 'Blush and Ivory Botanical',
  rebecca: 'Purple Ombre Diamond',
  nichelle: 'Gold Sparkle Dandelion',
  margaret: 'Retro Geometric Name',
  khirred: 'Golden Forest “Remember That”',
  pauline: 'Bloom with confidence',
  'adam-01': 'Adventure awaits',
  billy: 'Sports Car "Road of Life"',
};
const DESIGN_IDS = new Set(Object.keys(TUMBLER_DESIGN_NAMES));
const STEEL_BOTTLE_DESIGN_NAMES: Record<string, string> = {
  'steel-bottle-luke': 'Luke',
  'steel-bottle-adventures': 'Say yes to new adventures',
  'steel-bottle-02': 'Luke football',
};
const STEEL_BOTTLE_DESIGN_IDS = new Set(Object.keys(STEEL_BOTTLE_DESIGN_NAMES));
const SLIM_BOTTLE_DESIGN_IDS = new Set(['slim-bottle-khirred']);
const FONTS = new Set([
  'Original',
  'Script',
  'Modern',
  'Classic',
  'Handwritten',
  'Elegant',
  'Dainty',
  'Retro',
  'Tall',
  'Royal',
  'Chunky',
]);
const PRODUCT_CONFIG = {
  tumbler: { name: 'Personalised tumbler', unitAmount: 1800 },
  'steel-bottle': { name: 'Steel Bottle', unitAmount: 1000 },
  'slim-bottle': { name: 'Slim Bottle', unitAmount: 1500 },
} as const;

function isProductType(value: unknown): value is keyof typeof PRODUCT_CONFIG {
  return value === 'tumbler' || value === 'steel-bottle' || value === 'slim-bottle';
}

function isAllowedDesign(product: keyof typeof PRODUCT_CONFIG, designId: unknown): designId is string {
  if (product === 'steel-bottle') {
    return typeof designId === 'string' && STEEL_BOTTLE_DESIGN_IDS.has(designId);
  }
  if (product === 'slim-bottle') {
    return typeof designId === 'string' && SLIM_BOTTLE_DESIGN_IDS.has(designId);
  }
  return typeof designId === 'string' && DESIGN_IDS.has(designId);
}

function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('STRIPE_SECRET_KEY is not configured.');
  return new Stripe(secretKey);
}

function isReturnUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return (url.protocol === 'exp:' || url.protocol === 'neqshe:') && !!url.host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid order' }, { status: 400 });
  }
  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid order' }, { status: 400 });
  }

  const { designId, name, font, product, returnTo } = body as Record<string, unknown>;
  if (
    !isProductType(product) ||
    !isAllowedDesign(product, designId) ||
    typeof name !== 'string' ||
    name.length > 16 ||
    typeof font !== 'string' ||
    !FONTS.has(font) ||
    !isReturnUrl(returnTo)
  ) {
    return Response.json({ error: 'Invalid order' }, { status: 400 });
  }

  const productConfig = PRODUCT_CONFIG[product];
  const siteUrl = process.env.SITE_URL;
  if (!siteUrl) throw new Error('SITE_URL is not configured.');
  const site = new URL(siteUrl);
  if (site.protocol !== 'http:' && site.protocol !== 'https:') {
    throw new Error('SITE_URL must use HTTP or HTTPS.');
  }
  const back = new URL('/api/checkout/return', site);
  back.searchParams.set('to', returnTo);

  const designName = product === 'tumbler'
    ? TUMBLER_DESIGN_NAMES[designId]
    : product === 'steel-bottle'
      ? STEEL_BOTTLE_DESIGN_NAMES[designId]
      : designId;
  const order = { designId, designName, name: name.trim(), font, product };
  const session = await getStripe().checkout.sessions.create({
    mode: 'payment',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'gbp',
        unit_amount: productConfig.unitAmount,
        product_data: {
          name: product === 'slim-bottle' ? productConfig.name : `${productConfig.name} - ${designName}`,
          description: `Design: ${designName} (${order.designId}), Name: ${order.name || 'none'}`,
        },
      },
    }],
    shipping_address_collection: { allowed_countries: ['GB'] },
    metadata: order,
    payment_intent_data: { metadata: order },
    success_url: back.toString(),
    cancel_url: back.toString(),
  });

  return Response.json({ id: session.id, url: session.url });
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id || !id.startsWith('cs_')) {
    return Response.json({ error: 'Invalid checkout session' }, { status: 400 });
  }

  const session = await getStripe().checkout.sessions.retrieve(id);
  return Response.json(
    { paid: session.payment_status === 'paid' },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
