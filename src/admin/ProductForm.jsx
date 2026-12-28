import { useState } from 'react';
import { validCatalogProduct } from './productInput.js';

export default function ProductForm({ save, cancel, busy }) {
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = key => fields.get(key).trim();
    const product = { name:value('name'), per:value('per'), cents:Math.round(Number(value('price'))*100),
      limit:Number(value('limit')), max:Number(value('max')), description:value('description'), allergens:value('allergens') };
    if (!validCatalogProduct(product)) {
      setError('Use a plain name and unit without commas. The per-order maximum cannot exceed the batch size.');
      return;
    }
    setError('');
    try { await save(product); } catch (err) { setError(err.message); }
  }
  const field = 'mt-1 block min-h-11 w-full rounded-xl border border-line bg-white px-3 text-base';
  return <form onSubmit={submit} className="my-4 rounded-2xl border border-line bg-white p-5">
    <h3 className="font-display text-2xl">New bake</h3>
    <p className="mt-1 text-sm text-inkMuted">Save to Products in Google Sheets. Customers can order it once you publish a Saturday menu.</p>
    <fieldset disabled={busy} className="my-4 grid min-w-0 gap-3 text-sm font-medium sm:grid-cols-2">
      <label>Product name<input autoFocus className={field} name="name" required maxLength={64} placeholder="Pandan coconut loaf"/></label>
      <label>Sold by<input className={field} name="per" required maxLength={40} placeholder="Loaf or box of 3"/></label>
      <label>Price (S$)<input className={field} name="price" required type="number" inputMode="decimal" min=".01" step=".01" max="10000"/></label>
      <div className="grid grid-cols-2 gap-2">{[['limit','Batch size',10000],['max','Max per order',99]].map(([key,label,max])=>
        <label key={key}>{label}<input className={field} name={key} type="number" inputMode="numeric" required min="1" max={max}/></label>)}</div>
      <label>Description (optional)<input className={field} name="description" maxLength={500}/></label>
      <label>Allergens (optional)<input className={field} name="allergens" maxLength={200}/></label>
    </fieldset>
    {error && <p role="alert" className="mb-3 text-red-800">{error}</p>}
    <button disabled={busy} className="min-h-11 rounded-full bg-brandBrown px-5 text-white">{busy?'Saving…':'Save product'}</button>
    <button type="button" disabled={busy} className="min-h-11 px-4" onClick={cancel}>Cancel</button>
  </form>;
}
