import { useEffect, useState } from 'react';
import CinnamonLoader from '../components/ui/CinnamonLoader';
import { PICKUP_STORAGE_KEY, canPrepareDelivery, deliveryContact, deliveryOrders, deliveryStop, lalamoveLink, pooledDeliveryText } from './deliveries.js';

const button = 'rounded-full border border-line px-4 py-2 text-sm font-semibold disabled:opacity-50';
const dateLabel = date => new Intl.DateTimeFormat('en-SG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Singapore' }).format(new Date(date + 'T00:00:00+08:00'));

export function DeliveriesView({ data, loading, error, pickup, setPickup, savePickup, clearPickup, pickupNotice, notice, manualCopy, copy, includeCompleted, setIncludeCompleted, selected, setSelected, setBatch, refresh }) {
  const orders = data ? deliveryOrders(data.orders, includeCompleted) : [];
  const selectedOrders = orders.filter(order => selected.includes(order.orderNumber) && canPrepareDelivery(order));
  const disabled = loading || Boolean(error);
  return <section className="mt-8" aria-label="Deliveries">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h2 className="font-display text-3xl">Deliveries</h2><p className="mt-2 text-inkMuted">Move delivery details into Lalamove with less typing.</p></div>
      <button className={button} disabled={loading} onClick={refresh}>Refresh deliveries</button>
    </div>
    <div className="mt-5 rounded-2xl border border-line bg-white p-5">
      <label className="block text-sm font-semibold" htmlFor="delivery-pickup">Pickup address</label>
      <input id="delivery-pickup" className="mt-2 w-full rounded-lg border border-line p-3" maxLength={300} value={pickup} onChange={event => setPickup(event.target.value)} placeholder="Enter your full pickup address" autoComplete="off" />
      <div className="mt-3 flex flex-wrap gap-2"><button className={button} onClick={savePickup} disabled={!pickup.trim()}>Remember pickup</button><button className={button} onClick={clearPickup}>Clear pickup</button></div>
      <p className="mt-2 text-xs text-inkMuted">Remembered on this browser only. Leave blank to enter pickup in Lalamove.</p>
      {pickupNotice && <p className="mt-2 text-sm" role="status">{pickupNotice}</p>}
    </div>
    <p className="mt-4 text-sm text-inkMuted">Open in Lalamove prepares one pickup and one drop-off. Check map pins and unit numbers, add contacts, compare vehicles and confirm there. It does not book a rider or save an address-book entry.</p>
    {loading && <div className="mt-5 flex items-center gap-3" role="status"><CinnamonLoader size={40} /><span>Loading deliveries…</span></div>}
    {error && <p className="mt-5 rounded-xl bg-white p-4" role="alert">{error}</p>}
    {notice && <p className="mt-4 text-sm" role="status">{notice}</p>}
    {manualCopy && <label className="mt-4 block text-sm font-semibold">Copy manually: {manualCopy.label}<textarea className="mt-2 block min-h-32 w-full rounded-lg border border-line bg-white p-3 font-normal" readOnly value={manualCopy.text} onFocus={event => event.target.select()} /></label>}
    {data && <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <label className="text-sm font-semibold">Bake date<select className="ml-3 rounded-lg border border-line bg-white p-2" value={data.batch} disabled={disabled} onChange={event => setBatch(event.target.value)}>{!data.batch && <option value="">No upcoming bake</option>}{data.bakeDates.map(date => <option key={date} value={date}>{dateLabel(date)}</option>)}</select></label>
        <p className="text-xs text-inkMuted">{data.source === 'test-orders' ? 'Test Sheet' : 'Live Sheet'} · Updated {new Intl.DateTimeFormat('en-SG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Singapore' }).format(new Date(data.refreshedAt))} SGT</p>
      </div>
      {Object.values(data.quality).some(value => value > 0) && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm" role="status">Some order records need checking in This coming bake or the Sheet. Invalid dates may hide orders; duplicate or missing references cannot be prepared here.</p>}
      <label className="mt-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={includeCompleted} disabled={disabled} onChange={event => setIncludeCompleted(event.target.checked)} />Show completed deliveries</label>
      <div className="mt-4 rounded-2xl border border-line bg-white p-5">
        <p className="text-sm">Pooling deliveries? Select customers below, then copy their stop details to add them to one Lalamove booking.</p>
        <button className={button + ' mt-3'} disabled={disabled || !selectedOrders.length} onClick={() => copy('Selected stops', pooledDeliveryText(selectedOrders, pickup))}>Copy selected stops ({selectedOrders.length})</button>
        <p className="mt-2 text-xs text-inkMuted">Stops copy in the order shown. Review notes before sharing. Opening a link does not mark an order booked or completed.</p>
      </div>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">{orders.map((order, index) => {
        const ready = canPrepareDelivery(order) && !disabled;
        const contact = deliveryContact(order);
        return <article key={order.orderNumber + ':' + index} className="min-w-0 rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" aria-label={`Select ${order.orderNumber || 'order without reference'}`} disabled={!ready} checked={ready && selected.includes(order.orderNumber)} onChange={event => setSelected(event.target.checked ? [...selected, order.orderNumber] : selected.filter(ref => ref !== order.orderNumber))} />{order.orderNumber || 'Missing reference'}</label>
            <span className={`rounded-full px-3 py-1 text-xs ${order.paid ? 'bg-green-50 text-green-800' : 'bg-orange-50 text-orange-900'}`}>{order.paid ? 'Paid' : 'Unpaid — check before booking'}</span>
          </div>
          <h3 className="mt-3 text-lg font-semibold break-words">{order.name || 'Name not recorded'}</h3>
          <p className="mt-1 text-sm">{order.phone ? '+' + order.phone : 'Phone not recorded — check before booking'}</p>
          {order.completed && <p className="mt-2 text-sm font-semibold">Completed — check before booking again</p>}
          <p className="mt-4 whitespace-pre-wrap break-words text-sm">{order.address || 'Address missing — update the Sheet and refresh'}</p>
          <p className="mt-3 whitespace-pre-wrap break-words text-sm text-inkMuted">{order.itemsText}</p>
          {order.notes && <p className="mt-3 whitespace-pre-wrap break-words text-sm">Order notes: {order.notes}</p>}
          {(order.duplicate || !order.orderNumber.trim()) && <p className="mt-3 text-sm text-amber-900">Check this reference in the Sheet before preparing delivery.</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            {ready ? <a className={button + ' bg-brandBrown text-white'} href={lalamoveLink(pickup, order.address)} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Open in Lalamove</a> : <button className={button} disabled>Open in Lalamove</button>}
            <button className={button} disabled={!ready} onClick={() => copy('Address', order.address)}>Copy address</button>
            <button className={button} disabled={!ready || !contact} onClick={() => copy('Contact', contact)}>Copy contact</button>
            <button className={button} disabled={!ready} onClick={() => copy('Stop details', deliveryStop(order))}>Copy stop details</button>
          </div>
        </article>;
      })}</div>
      {!orders.length && <p className="mt-5 rounded-xl border border-line p-5 text-inkMuted">{data.batch ? 'No deliveries match this view.' : 'No upcoming bake is scheduled yet.'}</p>}
    </>}
  </section>;
}

export default function Deliveries({ environment }) {
  const storageKey = PICKUP_STORAGE_KEY + environment;
  const [pickup, setPickup] = useState(() => { try { return (localStorage.getItem(storageKey) || '').slice(0, 300); } catch { return ''; } });
  const [pickupNotice, setPickupNotice] = useState(''), [notice, setNotice] = useState(''), [manualCopy, setManualCopy] = useState(null);
  const [batch, setBatch] = useState(''), [attempt, setAttempt] = useState(0), [data, setData] = useState(null);
  const [loading, setLoading] = useState(true), [error, setError] = useState('');
  const [includeCompleted, setIncludeCompleted] = useState(false), [selected, setSelected] = useState([]);
  useEffect(() => {
    let active = true;
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 35000);
    fetch('/api/admin/bake-orders' + (batch ? `?batch=${encodeURIComponent(batch)}` : ''), { signal: controller.signal, cache: 'no-store', redirect: 'error' })
      .then(async response => {
        const result = await response.json();
        if (!response.ok || result.source !== `${environment}-orders`) throw new Error('Unable to load deliveries. Refresh or sign in again.');
        if (active) setData(result);
      })
      .catch(error => { if (active) setError(error.name === 'AbortError' ? 'Loading took too long. Refresh deliveries to try again.' : 'Unable to load deliveries. Refresh or sign in again.'); })
      .finally(() => { clearTimeout(timer); if (active) setLoading(false); });
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [batch, attempt, environment]);
  const copy = async (label, text) => {
    setNotice(''); setManualCopy(null);
    try { await navigator.clipboard.writeText(text); setNotice(`${label} copied.`); }
    catch { setNotice('Clipboard unavailable. Select and copy the text below.'); setManualCopy({ label, text }); }
  };
  const savePickup = () => {
    try { localStorage.setItem(storageKey, pickup.trim()); setPickupNotice('Pickup remembered on this browser.'); }
    catch { setPickupNotice('Pickup could not be remembered. You can still use it for this visit.'); }
  };
  const clearPickup = () => {
    setPickup('');
    try { localStorage.removeItem(storageKey); setPickupNotice('Remembered pickup cleared.'); }
    catch { setPickupNotice('Pickup cleared for this visit; browser storage could not be cleared.'); }
  };
  const reload = (nextBatch = batch) => {
    setLoading(true); setError(''); setData(null); setSelected([]); setManualCopy(null); setNotice('');
    setBatch(nextBatch); setAttempt(value => value + 1);
  };
  return <DeliveriesView {...{data,loading,error,pickup,savePickup,clearPickup,pickupNotice,notice,manualCopy,copy,includeCompleted,selected,setSelected}}
    setPickup={value => { setPickup(value); setPickupNotice(''); }} setIncludeCompleted={value => { setIncludeCompleted(value); setSelected([]); setManualCopy(null); setNotice(''); }}
    setBatch={reload} refresh={() => reload()} />;
}
