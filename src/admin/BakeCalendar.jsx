import ProductForm from './ProductForm.jsx';
import { useEffect, useState } from 'react';
import { createCalendarDraft, selectCalendarProduct } from './calendarDraft.js';

const localDay = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Singapore',year:'numeric',month:'2-digit',day:'2-digit'});
const dateKey = date => date.toISOString().slice(0,10);
const button = 'rounded-full border border-line px-4 py-2 disabled:opacity-50';
async function calendarRequest(options) {
  const response = await fetch('/api/admin/calendar',{cache:'no-store',...options});
  const data = await response.json();
  if (!response.ok) throw Error(data.error || 'Unable to load calendar.');
  return data;
}
export default function BakeCalendar() {
  const today = localDay.format(new Date());
  const upcoming = new Date(today+'T12:00:00Z');
  upcoming.setUTCDate(upcoming.getUTCDate()+6-upcoming.getUTCDay());
  const [month, setMonth] = useState(dateKey(upcoming).slice(0,7));
  const [data,setData] = useState(null);
  const [draft,setDraft] = useState(null);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const [adding,setAdding] = useState(false);
  const [drafts,setDrafts] = useState({});
  function remember() {
    if (draft && JSON.stringify(draft)!==JSON.stringify(createCalendarDraft(data,draft.date))) setDrafts(prev=>({...prev,[draft.date]:draft}));
  }
  async function addProduct(product) {
    setBusy(true);
    try {
      const saved = await calendarRequest({method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action:'createProduct',product})});
      if (!saved.product?.id) throw Error('Could not confirm the new product. Refresh and check Products.');
      const item = saved.product;
      setData(prev=>({...prev,products:[item,...prev.products.filter(p=>p.id!==item.id)]}));
      if (draft?.open) setDraft(selectCalendarProduct(draft,item.id,true));
      setAdding(false);
      setMessage(item.name+' saved to Products.'+(draft?.open?' Selected in your draft.':' Choose a Saturday to add it to the menu.'));
    } finally { setBusy(false); }
  }
  async function load() {
    try { setData(await calendarRequest()); }
    catch (error) { setMessage(error.message); }
  }
  useEffect(()=>{load();},[]);
  const first = new Date(month+'-01T12:00:00Z');
  function move(offset) {
    const next = new Date(first);
    next.setUTCMonth(next.getUTCMonth()+offset);
    remember();
    setMonth(dateKey(next).slice(0,7)); setDraft(null);
  }
  const saturdays = [];
  for (let i=1+(6-first.getUTCDay());i<=31;i+=7) {
    const day = new Date(first); day.setUTCDate(i);
    if (day.getUTCMonth()===first.getUTCMonth()) saturdays.push(dateKey(day));
  }
  function edit(date, open) {
    remember();
    const current = draft?.date===date ? draft : drafts[date] ?? createCalendarDraft(data,date);
    setDraft({...current,open:open ?? current.open});
    setDrafts(prev=>{const next={...prev}; delete next[date]; return next;});
    setMessage('');
  }
  async function publish() {
    setBusy(true);
    try {
      await calendarRequest({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)});
      setDrafts(prev=>{const next={...prev}; delete next[draft.date]; return next;});
      setDraft(null); setMessage('Published and saved to the Calendar sheet.'); await load();
    } catch(error) {setMessage(error.message); await load();}
    finally {setBusy(false);}
  }
  const label = date => new Date(date+'T12:00:00Z').toLocaleDateString('en-SG',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
  return <section className="mt-7" aria-labelledby="calendar-title">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="calendar-title" className="font-display text-3xl">Bake calendar</h2>
      {!adding && <button disabled={!data || busy} className={button} onClick={()=>setAdding(true)}>+ Add product</button>}
    </div>
    <p className="mt-2 text-sm text-inkMuted">Tap Yes to plan a bake. Changes stay private until you publish that Saturday.</p>
    {adding && <ProductForm save={addProduct} cancel={()=>setAdding(false)} busy={busy}/>}
    <p role="status" className="my-2">{message || (!data && 'Loading Saturdays…')}</p>
    {!data && <button className={button} onClick={load}>Refresh</button>}
    {data && <fieldset disabled={busy}><div className="flex items-center justify-between py-4">
      <button className={button} aria-label="Previous month" onClick={()=>move(-1)}>←</button>
      <strong>{first.toLocaleDateString('en-SG',{month:'long',year:'numeric',timeZone:'UTC'})}</strong>
      <button className={button} aria-label="Next month" onClick={()=>move(1)}>→</button></div>
      <div className="grid items-start gap-5 md:grid-cols-[19rem_1fr]">
      <div className="space-y-2">
        <p className="text-sm font-semibold">Open for orders?</p>
        {saturdays.map(date=>{
          const active = draft?.date===date;
          const plan = active ? draft : drafts[date];
          const saved = data.dates.find(day=>day.date===date);
          const open = plan?.open ?? saved?.open ?? false;
          const changed = plan && JSON.stringify(plan)!==JSON.stringify(createCalendarDraft(data,date));
          return <div key={date} className={'flex items-center justify-between gap-2 rounded-2xl border bg-white p-2 '+(active?'border-brandBrown':'border-line')}>
            <button className="min-h-12 flex-1 pl-2 text-left" aria-pressed={active} onClick={()=>edit(date)}>
              <strong>{label(date)}</strong>
              <span className="block text-xs text-inkMuted">{changed?'Unpublished':date<today?'Past bake':open?'Open':'Closed'}</span>
            </button>
            <div className="flex rounded-full bg-cream p-1">{[true,false].map(choice=>
              <button key={String(choice)} disabled={date<today} aria-label={(choice?'Yes':'No')+' for '+label(date)}
                aria-pressed={open===choice} onClick={()=>edit(date,choice)}
                className={'min-h-11 min-w-14 rounded-full px-3 font-medium disabled:opacity-50 '+(open===choice?(choice?'bg-brandBrown text-white':'bg-white shadow-sm'):'text-inkMuted')}>
                {choice?'Yes':'No'}</button>)}</div>
          </div>;
        })}
      </div>
      {!draft && <div className="rounded-2xl border border-dashed border-line p-6 text-inkMuted">Choose a Saturday to see its menu and reservations.</div>}
      {draft && <div className="min-w-0 rounded-2xl border border-line bg-surface p-4">
        <h3 className="font-display text-2xl">{label(draft.date)} · {draft.open?'Open':'Closed'}</h3>
        <p className="mb-3 text-sm">{draft.reservations} existing reservations</p>
        {!draft.open && <p className="mb-4">Publishing closes this date to new orders. Existing reservations and the menu are kept.</p>}
        <fieldset disabled={draft.date<today} hidden={!draft.open}>
        <fieldset className="my-4"><legend className="font-semibold">Products for this Saturday</legend>
        {data.products.map((p,i)=>{const duplicate=data.products.filter(other=>other.id===p.id).length>1;
          const selected = draft.productIds.includes(p.id);
          return <div key={p.id+'-'+i} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-2">
          <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={selected} disabled={duplicate || p.price<=0} onChange={e=>setDraft(selectCalendarProduct(draft,p.id,e.target.checked))}/>
          {p.image && <img src={p.image} alt="" className="h-10 w-12 rounded object-cover"/>}{p.name}{duplicate && ' (duplicate product ID)'}</label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" aria-label={`${p.name} special`} checked={draft.specialProductIds.includes(p.id)} disabled={!selected || duplicate || p.price<=0}
              onChange={e=>setDraft({...draft,specialProductIds:e.target.checked?[...draft.specialProductIds,p.id]:draft.specialProductIds.filter(id=>id!==p.id)})}/> Special
          </label></div>;})}</fieldset></fieldset>
        <p className="mb-3 text-sm"><strong>Menu preview</strong> · {draft.open ? data.products.filter(p=>draft.productIds.includes(p.id)).map(p=>p.name+(draft.specialProductIds.includes(p.id)?' (Special)':'')).join(', ') || 'Choose products' : 'Closed'}</p>
        <button className="min-h-12 rounded-full bg-brandBrown px-5 text-white disabled:opacity-50" disabled={draft.date<today || (draft.open && !draft.productIds.length)} onClick={publish}>{busy?'Saving…':draft.open?'Publish '+label(draft.date):'Close '+label(draft.date)}</button></div>}
      </div>
    </fieldset>}</section>;
}
