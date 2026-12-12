import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import worker from '../src/worker.js';
import production from '../src/productionWorker.js';
import isolated from '../src/testWorker.js';
import { withSecurity } from '../src/security.js';

const batch='2026-12-12';
const shopping={batchKey:batch,generatedAt:'2026-12-10T00:00:00Z',items:[{name:'private ingredient',quantity:10,location:'private supplier'}],warnings:['private warning']};
const env={MENU_SNAPSHOT:{get:async()=>({ok:true,currentBatch:batch,snapshots:{[batch]:{batchKey:batch,products:[],shopping}}})}};

test('all entry points redirect HTTP before accessing assets, storage or handlers',async()=>{
 for(const app of [worker,production,isolated]) for(const path of ['/', '/assets/app.js','/api/orders','/admin','/pay']) {
  const r=await app.fetch(new Request('http://swirlgirl.sg'+path+'?x=1'),{},{});
  assert.equal(r.status,308);assert.equal(r.headers.get('Location'),'https://swirlgirl.sg'+path+'?x=1');
 }
});
test('security headers apply to errors and preserve payment privacy headers',async()=>{
 const app=withSecurity({fetch:async()=>new Response('error',{status:403,headers:{'Referrer-Policy':'no-referrer'}})});
 const r=await app.fetch(new Request('https://swirlgirl.sg/pay'),{},{});
 assert.equal(r.status,403);assert.equal(r.headers.get('X-Frame-Options'),'DENY');
 assert.match(r.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
 assert.match(r.headers.get('Strict-Transport-Security'),/max-age=31536000/);
 assert.equal(r.headers.get('Referrer-Policy'),'no-referrer');assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');
});
test('localhost development still works over HTTP',async()=>{
 const app=withSecurity({fetch:async()=>new Response('ok')});
 assert.equal((await app.fetch(new Request('http://localhost:5173/'),{},{})).status,200);
});
test('public menu strips private ingredients and warnings without changing stored snapshot',async()=>{
 const r=await worker.fetch(new Request('https://swirlgirl.sg/api/menu?batch='+batch),env,{});
 assert.equal(r.status,200); const data=await r.json(); assert.deepEqual(data.shopping,{batchKey:'',generatedAt:'',items:[],warnings:[]});
 assert.equal(shopping.items[0].name,'private ingredient');
});
test('legacy test stock cannot be read with no session or a forged assertion',async()=>{
 const request=(token)=>new Request('https://test-swirl-girl.jaemcd95.workers.dev/api/stock?batch='+batch,{headers:token?{'Cf-Access-Jwt-Assertion':token}:{}});
 const configured={...env,ADMIN_ACCESS_ISSUER:'https://test.cloudflareaccess.com',ADMIN_ACCESS_AUD:'test',ADMIN_EMAILS:'one@example.com,two@example.com'};
 for(const token of [undefined,'forged.jwt.token']) assert.equal((await worker.fetch(request(token),configured,{})).status,401);
});
test('direct anonymous Apps Script menu also strips internal shopping details',()=>{
 const context=vm.createContext({console});vm.runInContext(fs.readFileSync(new URL('../apps-script/Code.gs',import.meta.url),'utf8'),context);
 vm.runInContext('readMenuPayload=()=>({ok:true,products:[],shopping:{items:[{name:"PRIVATE"}]}}); jsonResponse=value=>value;',context);
 const result=vm.runInContext('doGet({parameter:{}})',context);assert.equal(result.shopping.items.length,0);
});

test('order throttling happens before handlers and shares the apex/www IP key',async()=>{
 const keys=[];const binding={limit:async({key})=>{keys.push(key);return {success:false};}};
 const app=withSecurity({fetch:async()=>assert.fail('Throttled requests must not access checkout')});
 for(const host of ['swirlgirl.sg','www.swirlgirl.sg']) {
  const r=await app.fetch(new Request('https://'+host+'/api/orders',{method:'POST',headers:{'CF-Connecting-IP':'192.0.2.1'}}),{ORDER_RATE_LIMITER:binding},{});
  assert.equal(r.status,429);assert.equal(r.headers.get('Retry-After'),'60');assert.equal(r.headers.get('X-Frame-Options'),'DENY');
 }
 assert.deepEqual(keys,['orders:192.0.2.1','orders:192.0.2.1']);
});
test('required throttling fails closed when missing or unavailable',async()=>{
 const app=withSecurity({fetch:async()=>assert.fail('Security failure must not reach checkout')});
 const req=()=>new Request('https://swirlgirl.sg/api/orders',{method:'POST',headers:{'CF-Connecting-IP':'192.0.2.1'}});
 for(const env of [{REQUIRE_ORDER_RATE_LIMIT:'1'},{ORDER_RATE_LIMITER:{limit:async()=>{throw Error('offline');}}}]) assert.equal((await app.fetch(req(),env,{})).status,503);
});
test('nested entry wrappers count each order attempt once',async()=>{
 let count=0;const inner=withSecurity({fetch:async()=>new Response('ok')});
 const outer=withSecurity({fetch:(request,env,ctx)=>inner.fetch(request,{...env},ctx)});
 const r=await outer.fetch(new Request('https://swirlgirl.sg/api/orders',{method:'POST',headers:{'CF-Connecting-IP':'192.0.2.1'}}),{ORDER_RATE_LIMITER:{limit:async()=>{count++;return {success:true};}}},{});
 assert.equal(r.status,200);assert.equal(count,1);
});


test('oversized streamed menu publication stops before parsing or any handler',async()=>{
 let cancelled=false;
 const body=new ReadableStream({pull(controller){controller.enqueue(new Uint8Array(600000));},cancel(){cancelled=true;}});
 const app=withSecurity({fetch:async()=>assert.fail('Oversized publication must never reach handlers')});
 const r=await app.fetch(new Request('https://swirlgirl.sg/api/menu/sync',{method:'POST',body,duplex:'half'}),{},{});
 assert.equal(r.status,413);assert.equal(cancelled,true);
});
