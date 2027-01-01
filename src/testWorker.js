import { getCurrentBatchKey } from "./lib/batchSelection.js";
import { withSecurity } from "./security.js";
import { checkout, checkoutMenu, flushCheckout, publishCheckout, refreshCheckout } from "./cloudCheckout.js";
import { isAdminPath } from "./admin/access.js";
import { handleTestPayment, issueShortTestPayment, paymentItemsForOrder } from "./paynowTest.js";
import worker from './worker.js';

const HOST = 'test-swirl-girl.jaemcd95.workers.dev';
const SCRIPT_ID = '1JCK71mOfjevGafjHEj14Kr0Oj_O5e0zYi4H0eIwARt3FPB0R0Uvkftj9';
const SHEET_ID = '1N18vGGPWD9u47Wr2YeWfEydA4oK9Ab-ooEfIvycUbGc';
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function maintainTestMenu(env) {
  await flushCheckout(env);
  // A quiet test week can pass the cutoff without a Sheet edit or order.
  // Refresh in the scheduled job, keeping customer reads independent of Sheets.
  const row = await env.PAYMENT_ORDERS.prepare(
    "SELECT json_extract(snapshot, '$.bundle.currentBatch') AS batch FROM checkout_baseline WHERE id=1"
  ).first();
  if (row?.batch && row.batch < getCurrentBatchKey()) await refreshCheckout(env);
}

export default withSecurity({
  async scheduled(_event, env, ctx) {
    if (env.TEST_D1_CHECKOUT === "1") ctx.waitUntil(maintainTestMenu(env));
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname !== HOST) return reply({ ok: false, error: 'Test host only' }, 403);
    const cloudCheckout = env.TEST_D1_CHECKOUT === "1";
    if (url.pathname === '/api/paynow/resolve') {
      if (!env.PAYMENT_ORDERS?.prepare) return handleTestPayment(request, env);
      // Keep existing KV-backed short links readable during the transition.
      return handleTestPayment(request, {...env, MENU_SNAPSHOT:{get:async key => {
        const id=key.slice("isolated-test:paynow-link-v1:".length);
        let row;
        try {
          row = await env.PAYMENT_ORDERS.prepare("SELECT token FROM checkout_orders WHERE payment_id=?").bind(id).first();
        } catch (error) {
          const legacyToken = await env.MENU_SNAPSHOT.get(key);
          if (legacyToken) return legacyToken;
          throw error;
        }
        return row?.token || env.MENU_SNAPSHOT.get(key);
      }}});
    }
    if (url.pathname === '/pay' || url.pathname === '/pay/') {
      const asset = await env.ASSETS.fetch(request);
      const response = new Response(asset.body, asset);
      response.headers.set('Cache-Control', 'no-store');
      response.headers.set('Referrer-Policy', 'no-referrer');
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return response;
    }
    if (isAdminPath(url.pathname) && !['/api/admin/order-editor', '/api/admin/products', '/api/admin/calendar', '/api/admin/stock', '/api/admin/bake-orders', '/api/admin/reports', '/api/admin/menu', '/api/admin/photos/upload', '/api/admin/photos/publish'].includes(url.pathname)) return worker.fetch(request, { ...env, ISOLATED_TEST_BACKEND: true }, ctx);
    // Retire the old production publisher without changing production's script or
    // causing its monitoring to report a failed publish. Nothing is persisted.
    if (url.pathname === '/api/menu/sync') {
      return reply({ ok: true, ignored: true, reason: 'Test menu has a separate publisher' });
    }
    if (!env.TEST_ORDER_WEBHOOK_SECRET || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(env.TEST_APPS_SCRIPT_URL || '')) {
      if (url.pathname.startsWith('/api/')) return reply({ ok: false, error: 'Test backend is not configured' }, 503);
      return env.ASSETS.fetch(request);
    }
    if (cloudCheckout && url.pathname === "/api/orders") {
      try { return await checkout(request,env,ctx); }
      catch { console.error("Isolated checkout unavailable"); return reply({ok:false,error:"Test checkout temporarily unavailable"},503); }
    }
    let publication;
    if (url.pathname === '/api/test/menu/sync') {
      if (cloudCheckout && request.method === "POST") {
        const payload=await request.clone().json().catch(()=>null);
        if (payload?.secret === env.TEST_ORDER_WEBHOOK_SECRET && payload.checkout) {
          publication={...payload.checkout,bundle:{ok:true,currentBatch:payload.currentBatch,snapshots:payload.snapshots}};
          delete payload.checkout;
          request=new Request(request.url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
        }
      }
      url.pathname = '/api/menu/sync';
      request = new Request(url, request);
    }
    // One fresh snapshot per request. Start it alongside the identity check;
    // reuse it for validation and item labels, never across customer requests.
    const kv = env.MENU_SNAPSHOT;
    const needsMenu = ['/api/admin/stock', '/api/menu', '/api/stock', '/api/orders'].includes(url.pathname);
    async function readBundle() {
      if (cloudCheckout) {
        const db = env.PAYMENT_ORDERS;
        const bundle = await checkoutMenu(db);
        if (bundle) return bundle;
        const now = Date.now();
        const lease = await db.prepare("UPDATE checkout_baseline SET revision=? WHERE id=1 AND captured=0 AND revision<? RETURNING id")
          .bind(now,now-60000).first();
        if (lease) ctx.waitUntil(refreshCheckout(env));
      }
      return kv?.get("isolated-test:menu-snapshots-v1", "json");
    }
    const bundlePromise = needsMenu ? Promise.resolve().then(readBundle).catch(() => null) : null;
    // Check the authenticated target identity before any order write. A wrong
    // deployment URL fails closed instead of relaying into a production Sheet.
    if (url.pathname === '/api/orders') {
      try {
        const response = await fetch(env.TEST_APPS_SCRIPT_URL, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ secret: env.TEST_ORDER_WEBHOOK_SECRET, environment: 'test', action: 'testBackendInfo' }),
        });
        const info = await response.json();
        if (!response.ok || info.scriptId !== SCRIPT_ID || info.spreadsheetId !== SHEET_ID || info.orderWritesEnabled !== true) throw new Error('Mismatch');
      } catch {
        return reply({ ok: false, error: 'Test backend isolation check failed' }, 503);
      }
    }
    // Use a distinct key prefix so old published snapshots cannot leak into test.
    const isolated = {
      ...env,
      ISOLATED_TEST_BACKEND: true,
      ORDER_WEBHOOK_SECRET: env.TEST_ORDER_WEBHOOK_SECRET,
      ORDER_SHEET_WEBHOOK_URL: env.TEST_APPS_SCRIPT_URL,
      MENU_SETTINGS_URL: env.TEST_APPS_SCRIPT_URL,
      MENU_SNAPSHOT: kv && {
        get: (key, ...args) => bundlePromise && key === 'menu-snapshots-v1' && args[0] === 'json'
          ? bundlePromise : kv.get('isolated-test:' + key, ...args),
        put: (key, ...args) => kv.put('isolated-test:' + key, ...args),
        list: async (options) => {
          const result = await kv.list({ ...options, prefix: 'isolated-test:' + options.prefix });
          return { ...result, keys: result.keys.map((key) => ({ ...key, name: key.name.slice('isolated-test:'.length) })) };
        },
      },
    };
    let bundle;
    if (needsMenu) {
      bundle = await bundlePromise;
      if (!bundle) return reply({ ok: false, error: 'Publish the isolated test menu before testing orders' }, 503);
    }
    const orderRequest = url.pathname === '/api/orders' ? request.clone() : null;
    const response = await worker.fetch(request, isolated, ctx);
    if (publication && response.ok) await publishCheckout(env.PAYMENT_ORDERS,publication);
    if (url.pathname !== '/api/orders' || !response.ok) return response;
    // Enrich only the final validated backend result, including exact replays.
    // QR failure must never disguise a successfully saved order as a failure.
    try {
      const result = await response.clone().json();
      const { order } = await orderRequest.json();
      const items = paymentItemsForOrder(order, bundle?.snapshots?.[order.bakeWindow.trim()]);
      const paynow = await issueShortTestPayment(result, env, undefined, items || undefined);
      if (paynow) return reply({ ...result, paynow });
    } catch { /* Saved receipt and manual WhatsApp handoff remain available. */ }
    return response;
  },
});
