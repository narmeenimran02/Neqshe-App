import Stripe from 'stripe';

const DESIGN_IDS = new Set([
  'sarah-flowers',
  'pauline',
  'aliyah',
  'adam-orange',
  'adam-cream',
  'sarah-banner',
  'doctor',
  'khirred',
  'billy',
  'atiya',
  'nurse',
  'create',
  'alice-kindness',
  'alice-positive',
  'rebecca',
  'nichelle',
  'margaret',
  'christine',
  'carrie',
  'great-things',
  'not-perfect',
  'teaching',
  'stronger-storm',
  'luke',
  'beautiful-soul',
]);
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

  const { designId, name, font, returnTo } = body as Record<string, unknown>;
  if (
    typeof designId !== 'string' ||
    !DESIGN_IDS.has(designId) ||
    typeof name !== 'string' ||
    name.length > 16 ||
    typeof font !== 'string' ||
    !FONTS.has(font) ||
    !isReturnUrl(returnTo)
  ) {
    return Response.json({ error: 'Invalid order' }, { status: 400 });
  }

  const siteUrl = process.env.SITE_URL;
  if (!siteUrl) throw new Error('SITE_URL is not configured.');
  const site = new URL(siteUrl);
  if (site.protocol !== 'http:' && site.protocol !== 'https:') {
    throw new Error('SITE_URL must use HTTP or HTTPS.');
  }
  const back = new URL('/api/checkout/return', site);
  back.searchParams.set('to', returnTo);

  const order = { designId, name: name.trim(), font };
  const session = await getStripe().checkout.sessions.create({
    mode: 'payment',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'gbp',
        unit_amount: 1800,
        product_data: {
          name: 'Personalised tumbler',
          description: `Design: ${designId}, Name: ${order.name || 'none'}, Font: ${font}`,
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
