import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {handleLibrary} from '../src/admin/library.js';

const source = readFileSync(new URL('../apps-script/Code.gs',import.meta.url),'utf8');
const details = {description:'Bright lemon',allergens:'Milk, eggs',cents:1250};
function fixture() {
  const rows = [['product_id','Product Name','price_sgd','description','allergens','image_url','available','batch_limit','Cost'],
    ['lemon','Lemon',10,'Old','Milk','',false,6,2]];
  const writes = [];
  const sheet = {getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),
    getRange:(r,c)=>({getFormula:()=>'',setValue:v=>{writes.push(c); rows[r-1][c-1]=v;}})};
  const ctx = vm.createContext({SpreadsheetApp:{openById:()=>({getSheetByName:name=>name==='Products'?sheet:null}),flush(){}},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}});
  vm.runInContext(source,ctx);
  ctx.adminOrdersEnvironment=p=>p.environment==='test';
  ctx.clearMenuCache=()=>{};
  ctx.publishMenuSnapshot=()=>({ok:true});
  const read=()=>ctx.adminLibrary({action:'libraryRead',environment:'test'}).products[0];
  const previous=read().previous;
  const edit=changes=>ctx.adminLibrary({action:'libraryEdit',id:'lemon',environment:'test',previous,details,...changes});
  return {rows,writes,edit,read,ctx,sheet};
}

test('off-sale edits preserve stock, availability and costs, reject stale changes and allow retries',()=>{
  const h=fixture();
  assert.equal(h.read().name,'Lemon');
  assert.equal(h.edit().ok,true);
  assert.deepEqual(h.rows[1],['lemon','Lemon',12.5,'Bright lemon','Milk, eggs','',false,6,2]);
  assert.equal(h.edit().ok,true);
  assert.equal(h.edit({details:{...details,cents:30}}).conflict,true);
  assert.equal(h.writes.length,3);
});

test('reject duplicate IDs, formula cells, formula input and wrong environment before writing',()=>{
  const h=fixture();
  assert.equal(h.edit({environment:'production'}).ok,false);
  assert.equal(h.edit({details:{...details,description:' =1'}}).ok,false);
  h.sheet.getRange=()=>({getFormula:()=>'=1'});
  assert.equal(h.edit().conflict,true);
  h.rows.push(h.rows[1].slice());
  assert.equal(h.read().duplicate,true);
  assert.equal(h.edit().conflict,true);
  assert.deepEqual(h.writes,[]);
});

test('publication failure queues a refresh and supports a safe repeat save',()=>{
  const h=fixture();
  let queued;
  h.ctx.queueMenuSnapshotSync=name=>{queued=name;};
  h.ctx.publishMenuSnapshot=()=>({ok:false});
  assert.equal(h.edit().saved,true);
  assert.equal(queued,'Products');
  h.ctx.publishMenuSnapshot=()=>({ok:true});
  assert.equal(h.edit().ok,true);
  assert.equal(h.writes.length,3);
});

test('Worker enforces origin and selects the test environment independently of submitted fields',async t=>{
  const origin='https://test-swirl-girl.jaemcd95.workers.dev';
  const env={ISOLATED_TEST_BACKEND:true,ORDER_SHEET_WEBHOOK_URL:'https://example.invalid'};
  const request=(price,from=origin)=>new Request(origin+'/api/admin/products',{method:'POST',headers:{Origin:from},
    body:JSON.stringify({environment:'production',id:'lemon',previous:'old',details:{...details,cents:price,available:true}})});
  let sent;
  t.mock.method(globalThis,'fetch',async (_,options)=>{sent=JSON.parse(options.body);return Response.json({ok:true,products:[]});});
  assert.equal((await handleLibrary(request(100,'https://swirlgirl.sg'),env)).status,403);
  assert.equal((await handleLibrary(request(0),env)).status,400);
  assert.equal(sent,undefined);
  assert.equal((await handleLibrary(request(1250),env)).status,200);
  assert.equal(sent.environment,'test');
  assert.deepEqual(sent.details,details);
});
