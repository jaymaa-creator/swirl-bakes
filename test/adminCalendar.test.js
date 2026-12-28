import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { handleCalendar } from '../src/admin/calendar.js';
import { createCalendarDraft, selectCalendarProduct } from '../src/admin/calendarDraft.js';
const source = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
const clean = value => JSON.parse(JSON.stringify(value));
const date = '2099-01-03';
const products = [{id:'milo',price:10,available:true,special:true},{id:'pandan',price:12,available:true,special:false}];

test('draft copies products and specials independently; existing dates and explicit no-special plans win', () => {
  const prior = {date:'2098-12-27',open:true,productIds:['milo','pandan'],specialProductIds:['pandan']};
  const data = {dates:[prior],products,count:{}};
  const draft = createCalendarDraft(data,date);
  assert.deepEqual(draft.specialProductIds,['pandan']);
  draft.productIds.pop(); draft.specialProductIds.pop();
  assert.deepEqual(prior.productIds,['milo','pandan']); assert.deepEqual(prior.specialProductIds,['pandan']);
  const old = {date,open:true,productIds:['milo'],specialProductIds:[]};
  assert.deepEqual(createCalendarDraft({...data,dates:[prior,old]},date).specialProductIds,[]);
  assert.deepEqual(createCalendarDraft({...data,dates:[{...old,specialProductIds:undefined}]},date).specialProductIds,['milo']);
  assert.deepEqual(createCalendarDraft({...data,dates:[]},date).productIds,[]);
  const removed = selectCalendarProduct(createCalendarDraft(data,date),'pandan',false);
  assert.deepEqual(removed.specialProductIds,[]);assert.deepEqual(removed.productIds,['milo']);
});

const origin = 'https://swirlgirl.sg';
const env = {ORDER_SHEET_WEBHOOK_URL:'https://fixture.invalid',ORDER_WEBHOOK_SECRET:'fixture'};
const command = {date,open:true,productIds:['milo'],specialProductIds:['milo'],previous:'null',reservations:0};
const request = (body,from=origin) => new Request(origin+'/api/admin/calendar',{method:'POST',headers:{Origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)});
test('Worker validates specials before forwarding and preserves environment isolation', async t => {
  let sent;
  t.mock.method(globalThis,'fetch',async (_url,options) => {sent=JSON.parse(options.body);return Response.json({ok:true,saved:true});});
  for (const specialProductIds of [null,'milo',['pandan'],['milo','milo'],[null]]) assert.equal((await handleCalendar(request({...command,specialProductIds}),env)).status,400);
  assert.equal((await handleCalendar(request({...command,productIds:['milo','milo']}),env)).status,400);
  assert.equal((await handleCalendar(request(command,'https://evil.invalid'),env)).status,403);
  assert.equal(sent,undefined);
  assert.equal((await handleCalendar(request({...command,environment:'test',secret:'attacker'}),env)).status,200);
  assert.deepEqual(sent.specialProductIds,['milo']);assert.equal(sent.environment,'production');assert.equal(sent.secret,'fixture');
  const testOrigin='https://test-swirl-girl.jaemcd95.workers.dev';
  assert.equal((await handleCalendar(new Request(testOrigin+'/api/admin/calendar'),{...env,ISOLATED_TEST_BACKEND:true})).status,200);
  assert.equal(sent.environment,'test');
  assert.equal((await handleCalendar(new Request(testOrigin+'/api/admin/calendar'),env)).status,403);
});

function harness(initial = null) {
  const rows = [['date','open','notes','product_ids','special_product_ids']];
  if(initial) rows.push([initial.date,initial.open,'keep this note',JSON.stringify(initial.productIds),initial.specialProductIds === undefined ? '' : JSON.stringify(initial.specialProductIds)]);
  const events=[];
  const sheet={getLastRow:()=>rows.length,getDataRange:()=>({getValues:()=>rows.map(row=>[...row])}),getRange:(r,c)=>({setValue:value=>{events.push([r,c,value]);rows[r-1] ||= [];rows[r-1][c-1]=value;}})};
  const book={getSheetByName:name=>name==='Calendar'?sheet:{getDataRange:()=>({getValues:()=>[['Saturday Batch','Status']]})}};
  const ctx=vm.createContext({Date,console,Utilities:{formatDate:d=>new Date(d).toISOString().slice(0,10)},SpreadsheetApp:{openById:()=>book,flush:()=>{}},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}});
  vm.runInContext(source,ctx);
  ctx.adminOrdersEnvironment=p=>['production','test'].includes(p.environment)?p.environment:'';
  ctx.readMenuSettings=()=>products.map(p=>({...p,productName:p.id,priceSgd:p.price}));
  ctx.parseCalendarDate=value=>new Date(typeof value==='string'?value+'T12:00:00Z':value);
  ctx.formatBatchKey=d=>d.toISOString().slice(0,10);
  ctx.clearMenuCache=()=>events.push('clear');ctx.publishMenuSnapshot=()=>({ok:true});ctx.queueMenuSnapshotSync=()=>events.push('queue');
  return {ctx,rows,events,save:changes=>clean(ctx.adminCalendarCommand({environment:'production',action:'calendarSave',...command,...changes}))};
}
test('Calendar ledger round trips specials, preserves notes and retries without duplicate writes', () => {
  const h=harness();assert.equal(h.save().ok,true);
  const saved=clean(h.ctx.readBakeCalendar({getSheetByName:()=>({getLastRow:()=>h.rows.length,getDataRange:()=>({getValues:()=>h.rows.map(r=>[...r])})})}));
  assert.deepEqual(saved,[{date,open:true,productIds:['milo'],specialProductIds:['milo']}]);
  const writes=h.events.filter(Array.isArray).length;
  assert.equal(h.save().ok,true);assert.equal(h.events.filter(Array.isArray).length,writes);assert.equal(h.rows.length,2);
  const old=saved[0];assert.equal(h.save({previous:JSON.stringify(old),specialProductIds:[]}).ok,true);
  assert.equal(h.rows[1][4],'[]');
  const notes=harness({...old});assert.equal(notes.save({previous:JSON.stringify(old),specialProductIds:[]}).ok,true);assert.equal(notes.rows[1][2],'keep this note');
});
test('Apps Script rejects invalid and stale specials, preserves legacy clients, reports publication pending', () => {
  for(const specialProductIds of [null,'milo',['pandan'],['milo','milo']]) {
    const h=harness();assert.equal(h.save({specialProductIds}).ok,false);assert.equal(h.events.length,0);
  }
  const old={date,open:true,productIds:['milo','pandan'],specialProductIds:['pandan']};
  const h=harness(old);assert.equal(h.save().ok,false);assert.equal(h.events.length,0);
  assert.equal(h.save({productIds:old.productIds,specialProductIds:undefined,previous:JSON.stringify(old)}).ok,true);
  assert.equal(h.rows[1][4],'["pandan"]');
  const legacy={date,open:true,productIds:['milo']};const l=harness(legacy);
  assert.equal(l.save({previous:JSON.stringify(legacy),specialProductIds:undefined}).ok,true);assert.equal(l.rows[1][4],'["milo"]');
  const pending=harness();pending.ctx.publishMenuSnapshot=()=>({ok:false});
  const result=pending.save();assert.equal(result.saved,true);assert.equal(result.ok,false);assert.match(result.error,/pending/);assert.ok(pending.events.includes('queue'));
  pending.ctx.publishMenuSnapshot=()=>({ok:true});assert.equal(pending.save().ok,true);assert.equal(pending.rows.length,2);
});


test('Calendar adds product and special columns without overwriting operator columns', () => {
  const h=harness(); h.rows[0].splice(3);
  assert.equal(h.save().ok,true);
  assert.deepEqual(h.rows[0],['date','open','notes','product_ids','special_product_ids']);
  assert.equal(h.rows[1][3],'["milo"]');assert.equal(h.rows[1][4],'["milo"]');
});

const bake = {name:'Lemon Loaf',per:'Loaf',cents:1250,limit:8,max:2,description:'Fresh lemon',allergens:'Eggs, gluten'};
test('adding a bake writes a single hidden Products row and never overwrites another product', async t=>{
  const rows=[['product_id','Product Name','description','price_sgd','max_quantity','batch_limit','available','allergens','per','image_url','special','test-available','recipe_name','Cost']];
  const table = values=>({getDataRange:()=>({getValues:()=>clean(values)}),getLastRow:()=>values.length,getMaxRows:()=>100,
    getRange:(r,c,n,w)=>({setValues:([row])=>{assert.deepEqual([r,c,n,w],[2,1,1,12]); values.push(clean(row));}})});
  const book={getSheetByName:name=>name==='Products'?table(rows):table([['product_id'],['tote-bag']])};
  const ctx=vm.createContext({SpreadsheetApp:{openById:()=>book,flush(){}},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}});
  vm.runInContext(source,ctx);
  ctx.adminOrdersEnvironment=p=>p.environment==='production';
  const save=product=>ctx.createAdminProduct({environment:'production',product});
  let calls=0;
  t.mock.method(globalThis,'fetch',async(_,opts)=>{
    calls++;
    const payload=JSON.parse(opts.body);
    assert.equal(payload.action,'createProduct');
    assert.equal(payload.product.available,undefined);
    return Response.json(ctx.createAdminProduct(payload));
  });
  const send=product=>handleCalendar(request({action:'createProduct',product}),env);
  for(const change of [{description:'=IMPORTDATA(1)'},{name:'  bad'},{limit:1},{max:-1},{cents:0},{per:'@formula'}]){
    const bad={...bake,...change};
    assert.equal((await send(bad)).status,400);assert.equal(save(bad).ok,false);
  }
  assert.equal(calls,0);
  assert.equal(save({...bake,name:'Constructor'}).conflict,true);
  assert.equal(save({...bake,name:'Tote Bag'}).conflict,true);
  assert.equal(ctx.createAdminProduct({environment:'test',product:bake}).ok,false);
  assert.equal((await (await send({...bake,available:true})).json()).product.id,'lemon-loaf');
  assert.deepEqual(rows[1],['lemon-loaf','Lemon Loaf','Fresh lemon',12.5,2,8,false,'Eggs, gluten','Loaf','',false,false]);
  assert.equal((await send(bake)).status,200);
  assert.equal((await send({...bake,cents:1300})).status,409);
  assert.equal(rows.length,2);
});
