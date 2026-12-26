export function GET(req: Request) {
  const to = new URL(req.url).searchParams.get('to');
  if (!to) return new Response('Bad link', { status: 400 });

  try {
    const url = new URL(to);
    if ((url.protocol !== 'exp:' && url.protocol !== 'neqshe:') || !url.host) {
      return new Response('Bad link', { status: 400 });
    }
    return new Response(null, { status: 302, headers: { Location: url.toString() } });
  } catch {
    return new Response('Bad link', { status: 400 });
  }
}
