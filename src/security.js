const checked = Symbol("security checked");

// Apply before dispatch so insecure requests never reach order or admin handlers.
export function withSecurity(worker) {
  return { ...worker, async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
      url.protocol = 'https:';
      return new Response(null, { status: 308, headers: { Location: url.toString(), 'Cache-Control': 'no-store' } });
    }
    let result;
    const limit = { '/api/orders': 16000, '/api/paynow/resolve': 20000, '/api/menu/sync': 1048576, '/api/test/menu/sync': 1048576 }[url.pathname];
    if (!env[checked] && limit && request.method === 'POST') {
      let size = 0;
      const chunks = [];
      try {
        if (Number(request.headers.get('Content-Length')) > limit) throw new Error('Too large');
        const reader = request.body?.getReader();
        if (reader) while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > limit) { await reader.cancel(); throw new Error('Too large'); }
          chunks.push(value);
        }
        const bytes = new Uint8Array(size);
        let offset = 0;
        for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
        request = new Request(request, { body: bytes });
      } catch {
        result = Response.json({ ok: false, error: 'Request body is too large or unreadable' }, { status: 413, headers: { 'Cache-Control': 'no-store' } });
      }
    }
    if (!result && !env[checked] && url.pathname === '/api/orders' && request.method === 'POST') {
      if (!env.ORDER_RATE_LIMITER && env.REQUIRE_ORDER_RATE_LIMIT === '1') {
        result = Response.json({ ok: false, error: 'Order security is temporarily unavailable. Please try again.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
      } else if (env.ORDER_RATE_LIMITER) {
        try {
          const ip = request.headers.get('CF-Connecting-IP');
          if (!ip) throw new Error('Missing edge identity');
          const { success } = await env.ORDER_RATE_LIMITER.limit({ key: `orders:${ip}` });
          if (!success) result = Response.json({ ok: false, error: 'Too many order attempts. Please wait a minute and try again.' }, { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } });
        } catch {
          result = Response.json({ ok: false, error: 'Order security is temporarily unavailable. Please try again.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
        }
      }
    }
    if (!result) result = await worker.fetch(request, { ...env, [checked]: true }, ctx);
    const response = new Response(result.body, result);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Content-Security-Policy', "frame-ancestors 'none'; base-uri 'self'; object-src 'none'");
    if (!response.headers.has('Referrer-Policy')) response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (url.protocol === 'https:') response.headers.set('Strict-Transport-Security', 'max-age=31536000');
    return response;
  } };
}
