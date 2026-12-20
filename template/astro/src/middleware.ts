import { defineMiddleware } from 'astro:middleware';
export const onRequest = defineMiddleware(async (ctx, next) => {
  const lang = ctx.params.lang;
  if (lang && lang !== 'en') return new Response('Not found', { status: 404 });
  const res = await next();
  if (
    res.status === 200 &&
    res.headers.get('content-type')?.startsWith('text/html') &&
    !ctx.isPrerendered
  ) {
    res.headers.set('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=120');
  }
  return res;
});
