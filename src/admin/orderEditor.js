import { normalizeOrderRequest, productLabel, validateOrderAgainstMenu } from '../worker.js';
import { inventoryForEdit, manualOrder, refreshCheckout } from '../cloudCheckout.js';
import { readLimited } from './photos.js';
import { originalBasket } from './editorModel.js';
import { COLLECTION_OPTION, DELIVERY_OPTION, PICKUP_WINDOWS } from '../config/orderPolicy.js';

const reply = (body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
const conflict = error=>reply({error},409);
const invalid = ()=>reply({error:'Check the order details and try again.'},400);
const uncertain = ()=>reply({error:'Save unconfirmed. Refresh orders and check the Sheet before entering another order.'},503);
const text = (s,max)=>typeof s==='string' && s.length<=max && s===s.trim();
const date = s=>text(s,10) && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s+'T12:00:00Z').getUTCDay()===6;

export function editorProducts(menu) {
  if (!menu || !menu.calendar?.some(d=>d.date===menu.batchKey && d.open)) return [];
  return menu.products.filter(p=>p.available && Number(p.priceSgd)>0 &&
    menu.products.filter(q=>q.id===p.id).length===1).map(p=>({
    id:p.id,label:productLabel(p),merch:p.kind==='merch',cents:Math.round(Number(p.priceSgd)*100),
    max:Math.min(100,Number(p.maxQuantity)||0),left:p.remainingQuantity ?? null,
  }));
}

// Reserve only increases, in the same revision transaction as public checkout.
// A late snapshot cannot clear the hold while the Sheet write is in flight.
export async function holdAmendment(db,revision,number,hold) {
  const [result] = await db.batch([
    db.prepare(`UPDATE checkout_orders SET reserved=? WHERE delivered=1 AND reserved IS NULL
      AND json_extract(receipt,'$.orderNumber')=? AND (SELECT revision FROM checkout_baseline WHERE id=1)=?
      AND (SELECT count(*) FROM checkout_orders WHERE json_extract(receipt,'$.orderNumber')=?)=1
      RETURNING request_id`).bind(JSON.stringify(hold),number,revision,number),
    db.prepare('UPDATE checkout_baseline SET revision=revision+1 WHERE id=1 AND revision=?').bind(revision),
  ]);
  return result.results[0]?.request_id;
}

async function amend(env,data) {
  const {batch,orderNumber,revision,details} = data;
  if (!date(batch) || !text(orderNumber,80) || !/^[A-Za-z0-9-]+$/.test(orderNumber) ||
      !text(revision,64) || !/^[a-f0-9]{64}$/.test(revision) || !details) return invalid();
  const {name,notes,delivery,address,pickupTime} = details;
  if (!text(name,80) || !name || !text(notes,500) || !text(address,300) || !text(pickupTime,40) ||
      !(delivery===DELIVERY_OPTION ? address && !pickupTime : delivery===COLLECTION_OPTION && !address && PICKUP_WINDOWS.includes(pickupTime))) return invalid();
  const command = {action:'adminUpdateBakeOrder',change:'amend',orderNumber,batch,revision,
    details:{name,notes,delivery,address,pickupTime}};
  const db = env.PAYMENT_ORDERS;
  if (data.basket) {
    if (!text(data.previousItems,6000)) return invalid();
    const normalized = normalizeOrderRequest({requestId:crypto.randomUUID(),order:{
      ...command.details,bakeWindow:batch,phone:'00000000',lineItems:data.basket.lineItems,
      bananaChocolateChips:data.basket.bananaChocolateChips,quotedTotalSgd:data.basket.quotedTotalSgd}});
    if (normalized.error) return invalid();
    const {menus,revision:stockRevision} = await inventoryForEdit(db);
    const menu = menus[batch], products = editorProducts(menu);
    const previous = originalBasket(data.previousItems,products);
    if (!previous || normalized.order.lineItems.some(l=>!products.some(p=>p.id===l.productId)))
      return conflict('The original basket or selected products need checking. Refresh the menu.');
    for (const p of menu.products) if (p.remainingQuantity != null)
      p.remainingQuantity = Number(p.remainingQuantity)+(previous.quantities[p.id]||0);
    const checked = validateOrderAgainstMenu(normalized.order,menu);
    if (checked.error) return conflict(checked.error);
    const items = {};
    for (const line of normalized.order.lineItems)
      items[line.productId]=Math.max(0,line.quantity-(previous.quantities[line.productId]||0));
    command.previousItems=data.previousItems;
    command.basket=normalized.order;
    command.editUntil=Date.now()+120000;
    command.requestId=await holdAmendment(db,stockRevision,orderNumber,{batch,items,editUntil:command.editUntil});
    if (!command.requestId) return conflict('This order is still syncing or stock changed. Refresh before editing quantities.');
  }
  const response=await fetch(env.ORDER_SHEET_WEBHOOK_URL,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...command,environment:env.productionCheckout?'production':'test',secret:env.ORDER_WEBHOOK_SECRET}),
    signal:AbortSignal.timeout(45000)});
  const result=await response.json();
  if (!response.ok || !result.ok || !result.saved) {
    if (result.errorCode==='ORDER_CONFLICT') {
      if (command.requestId) await db.batch([
        db.prepare("UPDATE checkout_orders SET reserved=NULL WHERE request_id=? AND json_extract(reserved,'$.editUntil')=?").bind(command.requestId,command.editUntil),
        db.prepare("UPDATE checkout_baseline SET revision=revision+1 WHERE id=1")]);
      return conflict('Order or menu changed, or this adjustment is protected. Refresh and check the order.');
    }
    return uncertain();
  }
  if (command.requestId) {
    // Retire the obsolete receipt link. A fresh snapshot releases the stock hold.
    await db.prepare(`UPDATE checkout_orders SET token='',receipt=json_set(json_remove(receipt,'$.paynow'),'$.amountDueSgd',?),
      reserved=json_set(reserved,'$.editUntil',?) WHERE request_id=? AND json_extract(reserved,'$.editUntil')=?`)
      .bind(command.basket.quotedTotalSgd,result.writtenAt || Date.now(),command.requestId,command.editUntil).run();
    try { await refreshCheckout(env); } catch { return reply({ok:true,orderNumber,pendingStock:true}); }
  }
  return reply({ok:true,orderNumber});
}

export async function handleOrderEditor(request,env) {
  const url=new URL(request.url);
  const test=env.ISOLATED_TEST_BACKEND===true && env.TEST_D1_CHECKOUT==='1' && !env.productionCheckout;
  const live=env.productionCheckout===true && !env.ISOLATED_TEST_BACKEND;
  if (!(test && url.origin==='https://test-swirl-girl.jaemcd95.workers.dev' || live && url.origin==='https://swirlgirl.sg') ||
      !env.PAYMENT_ORDERS || !env.ORDER_WEBHOOK_SECRET || !env.ORDER_SHEET_WEBHOOK_URL ||
      (test && (env.TEST_APPS_SCRIPT_URL!==env.ORDER_SHEET_WEBHOOK_URL || env.TEST_ORDER_WEBHOOK_SECRET!==env.ORDER_WEBHOOK_SECRET)))
    return reply({error:'Order editing unavailable.'},403);
  if (request.method==='GET') {
    const batch=url.searchParams.get('batch');
    if (!date(batch)) return invalid();
    const {menus}=await inventoryForEdit(env.PAYMENT_ORDERS);
    return reply({products:editorProducts(menus[batch])});
  }
  if (request.method!=='POST') return reply({error:'Method not allowed.'},405);
  if (request.headers.get('Origin')!==url.origin) return reply({error:'Invalid origin.'},403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return invalid();
  let data;
  try { data=JSON.parse(new TextDecoder().decode(await readLimited(request,16000))); }
  catch { return invalid(); }
  try {
    if (data?.change==='amend') return await amend(env,data);
    if (data?.change!=='create') return invalid();
    const normalized=normalizeOrderRequest(data);
    if (normalized.error || normalized.order.referralCode || !date(normalized.order.bakeWindow) ||
        !/^\+?\d{8,15}$/.test(normalized.order.phone)) return invalid();
    return await manualOrder(env,normalized);
  } catch { return uncertain(); }
}
