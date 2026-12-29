import { useEffect, useRef, useState } from 'react';
import { COLLECTION_OPTION, DELIVERY_OPTION, DELIVERY_MINIMUM_SGD, PICKUP_WINDOWS } from '../config/orderPolicy.js';
import { originalBasket, quote } from './editorModel.js';

const money = cents => 'S$'+(cents/100).toFixed(2);
const field = 'mt-1 block min-h-11 w-full rounded-xl border border-line bg-white p-3 text-base';
const button = 'min-h-11 rounded-full border border-line bg-white px-4 text-sm font-semibold disabled:opacity-40';
const endpoint = '/api/admin/order-editor';

export default function OrderEditor({batch,order,close,saved}) {
  const dialog = useRef(null);
  const [requestId] = useState(()=>crypto.randomUUID());
  const [busy,setBusy] = useState(false), [error,setError] = useState('');
  const [products,setProducts] = useState(null), [review,setReview] = useState(null);
  const [basket,setBasket] = useState(!order), [quantities,setQuantities] = useState({});
  const [chips,setChips] = useState(false);
  const initial = /^delivery/i.test(order?.fulfilment) ? DELIVERY_OPTION : COLLECTION_OPTION;
  const [delivery,setDelivery] = useState(initial);
  const [uncertain,setUncertain] = useState(false);
  const canAdjust = !order || (!order.paid && order.basketEditable);
  useEffect(()=>{
    const el=dialog.current;
    el.showModal();
    return ()=>el.close();
  },[]);
  useEffect(()=>{
    if (!canAdjust) return;
    const controller=new AbortController();
    fetch(endpoint+'?batch='+encodeURIComponent(batch),{cache:'no-store',redirect:'error',signal:controller.signal})
      .then(async r=>{
        if (!r.ok) throw Error();
        const {products:list}=await r.json();
        if (!controller.signal.aborted) setProducts(list);
      }).catch(()=>{if (!controller.signal.aborted) setError('Menu unavailable. Close and reopen to try again.');});
    return ()=>controller.abort();
  },[batch,canAdjust]);
  const prior=order && products ? originalBasket(order.itemsText,products) : null;
  const amounts=quote(products||[],quantities,delivery,chips);
  function prepare(event) {
    event.preventDefault();
    if (busy || review) return;
    setError('');
    const form=new FormData(event.currentTarget);
    const get=key=>String(form.get(key)||'').trim();
    const details={name:get('name'),notes:get('notes'),delivery,pickupTime:get('pickupTime'),address:get('address')};
    const phone=get('phone').replace(/[\s()-]/g,'');
    if (!order && !/^\+?\d{8,15}$/.test(phone)) return setError('Enter a valid WhatsApp number including the country code for overseas numbers.');
    if (basket && !amounts.bakes) return setError('Choose at least one bake.');
    if (basket && amounts.fee && amounts.bakes<DELIVERY_MINIMUM_SGD*100) return setError('Delivery requires S$'+DELIVERY_MINIMUM_SGD+' of bakes.');
    const lines={lineItems:Object.entries(quantities).filter(([,q])=>q>0).map(([productId,quantity])=>({productId,quantity})),
      quotedTotalSgd:amounts.total/100,bananaChocolateChips:!!quantities['banana-bread'] && chips};
    setReview(order ? {change:'amend',batch,orderNumber:order.orderNumber,revision:order.revision,details,
      ...(basket?{previousItems:order.itemsText,basket:lines}:{})} :
      {change:'create',requestId,order:{...details,...lines,phone,bakeWindow:batch}});
    dialog.current.scrollTop=0;
  }
  async function commit() {
    if (busy || !review) return;
    setBusy(true); setError('');
    try {
      const r=await fetch(endpoint,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(review)});
      const result=await r.json();
      if (!r.ok || !result.ok) {
        if (r.status>=500) throw Error();
        setError(result.error || 'Check this order and refresh.'); return;
      }
      saved(result.orderNumber+(result.pending?' reserved. Google Sheets sync pending. Do not add it again.':
        result.pendingStock?' saved. Stock is still refreshing.':order?' updated.':' added as unpaid.'));
    } catch {
      setUncertain(true); setError('Save unconfirmed. Check the order list before entering another order.');
    } finally { setBusy(false); }
  }
  const details=review?.details || review?.order;
  return <dialog ref={dialog} onCancel={e=>{e.preventDefault();if(!busy) close();}} aria-labelledby="editor-title"
    className="m-auto max-h-[90dvh] w-[94vw] max-w-xl overflow-y-auto rounded-3xl bg-cream p-5 text-ink shadow-xl backdrop:bg-black/40 sm:p-7">
    <div className="flex items-center justify-between gap-3">
      <div><p className="text-sm text-brandBrown">{batch} · {order?.orderNumber || 'New order'}</p>
        <h3 id="editor-title" className="font-display text-3xl">{review?'Review order':order?'Edit order':'Add manual order'}</h3></div>
      <button className={button} type="button" disabled={busy} onClick={close}>Close</button>
    </div>
    <form onSubmit={prepare} hidden={!!review}>
      <div className="mt-5 grid gap-4 text-sm font-medium">
        <label>Customer name<input required className={field} name="name" maxLength={80} defaultValue={order?.name}/></label>
        {order ? <p>WhatsApp · {order.phone?'+'+order.phone:'Not recorded'}</p> :
          <label>WhatsApp number<input required className={field} name="phone" type="tel" maxLength={40} placeholder="Singapore mobile number"/></label>}
        {order && <div className="rounded-xl bg-white p-4">
          <p>{order.itemsText}</p><p className="my-2 font-semibold">{money(order.amountCents)} · {order.paid?'Paid':'Unpaid'}</p>
          {canAdjust && prior ? <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5" checked={basket}
            onChange={e=>{setBasket(e.target.checked);setQuantities(prior.quantities);setChips(prior.chips);setDelivery(initial);}}/>Change items or fulfilment at current prices</label> :
            <p className="text-inkMuted">{canAdjust && !products && !error?'Checking menu…':'Basket locked. You can still update handover details.'}</p>}
        </div>}
        {basket && <section><h4 className="mb-2 text-lg font-semibold">Items</h4>
          {!products && !error && <p role="status">Checking stock…</p>}
          {products?.length===0 && <p>No published products for this date. Choose another bake.</p>}
          {products?.map(p=>{
            const q=quantities[p.id]||0;
            const max=Math.min(p.max,p.left==null?p.max:p.left+(prior?.quantities[p.id]||0));
            const change=n=>setQuantities(current=>({...current,[p.id]:n}));
            return <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3">
              <div className="min-w-32 flex-1"><p>{p.label}</p><p className="text-xs text-inkMuted">{money(p.cents)} · {max>0?'Max '+max:'Sold out'}</p></div>
              <div className="flex items-center gap-2"><button type="button" className={button} aria-label={'Remove '+p.label} disabled={!q} onClick={()=>change(q-1)}>−</button>
              <span className="min-w-5 text-center">{q}</span><button type="button" className={button} aria-label={'Add '+p.label} disabled={q>=max} onClick={()=>change(q+1)}>+</button></div>
            </div>;
          })}
          {quantities['banana-bread']>0 && <label><input type="checkbox" checked={chips} onChange={e=>setChips(e.target.checked)}/> Chocolate chips (+S$2 per cake)</label>}
        </section>}
        <label>Fulfilment<select className={field} value={delivery} disabled={!basket} onChange={e=>setDelivery(e.target.value)}>
          <option value={COLLECTION_OPTION}>Self-collection</option><option value={DELIVERY_OPTION}>Delivery (+S$15)</option></select></label>
        {delivery===DELIVERY_OPTION ? <label>Full address, unit and postal code<textarea className={field} name="address" required maxLength={300} defaultValue={order?.address}/></label> :
          <label>Pickup time<select name="pickupTime" className={field} required defaultValue={order?.collectionSlot || ''}>
            <option value="">Choose a time</option>{PICKUP_WINDOWS.map(t=><option key={t}>{t}</option>)}</select></label>}
        <label>Notes (optional)<textarea className={field} maxLength={500} name="notes" defaultValue={order?.notes}/></label>
        <button disabled={basket && !amounts.bakes} className="min-h-12 rounded-full bg-brandBrown px-4 text-white disabled:opacity-50">Review · {money(basket?amounts.total:order.amountCents)}</button>
      </div>
    </form>
    {review && <div className="mt-5 space-y-4 break-words">
      <p><strong>{details.name}</strong> · {review.order?.phone || order?.phone}</p>
      {basket ? products.filter(p=>quantities[p.id]).map(p=><p key={p.id}>{quantities[p.id]} × {p.label} · {money(quantities[p.id]*p.cents)}</p>) : <p>{order.itemsText}</p>}
      {basket && chips && quantities['banana-bread']>0 && <p>Chocolate chips · {money(200*quantities['banana-bread'])}</p>}
      <p>{details.delivery} · {details.address || details.pickupTime}</p>
      {details.notes && <p className="whitespace-pre-wrap">{details.notes}</p>}
      <p className="text-xl font-semibold">{order && basket ? money(order.amountCents)+' → ':''}{money(basket?amounts.total:order.amountCents)}</p>
      <p className="text-sm">{!order?'Saved unpaid. No QR, referral credit or customer message.':basket?'This replaces the basket and retires the old payment link. Confirm the new total with the customer.':'The total and payment status stay the same.'}</p>
      <div className="flex flex-wrap gap-2">
        <button className="min-h-11 rounded-full bg-brandBrown px-5 text-white" disabled={busy || (uncertain && !!order)} onClick={commit}>{busy?'Saving…':uncertain && !order?'Retry same request':order?'Save changes':'Add unpaid order'}</button>
        <button className={button} disabled={busy || uncertain} onClick={()=>{setReview(null);setError('');}}>Back</button>
      </div>
    </div>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-white p-3 text-sm text-red-800">{error}</p>}
  </dialog>;
}
