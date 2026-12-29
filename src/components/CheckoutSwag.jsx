import { money } from "../lib/pricing";

export default function CheckoutSwag({ menu, items, hasBakes, quantityOptions, onQuantityChange }) {
  if (menu.length === 0) return null;

  return (
    <section aria-labelledby="checkout-swag-title" className="rounded-card border border-line bg-cream p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="checkout-swag-title" className="text-lg font-semibold text-brandBrown">Swirl Girl Swag</h2>
        <span className="rounded-full bg-surface px-3 py-1 text-xs text-inkMuted">Optional</span>
      </div>
      <p className="mt-2 text-xs leading-5 text-inkMuted">Add a little Swirl Girl to your order. Collected or delivered with your bakes.</p>
      {!hasBakes ? <p className="mt-2 text-xs font-medium text-brandBrown">Choose your bakes first to add swag.</p> : null}
      <div className="mt-4 grid gap-3">
        {menu.map((item) => {
          const available = item.available !== false;
          const quantity = Number(items[item.id] || 0);
          return (
            <div key={item.id} data-product-id={item.id} className="rounded-2xl border border-line bg-surface p-3">
              <div className="flex items-start gap-3">
                {item.image ? (
                  <img src={item.image} alt={item.imageAlt || item.name} loading="lazy" decoding="async" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                ) : null}
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-ink">{item.name}</h3>
                  {item.note ? <p className="mt-1 text-xs leading-5 text-inkMuted">{item.note}</p> : null}
                  <p className="mt-1 text-sm font-semibold text-brandBrown">{money(item.priceSgd)} {item.unitLabel || "each"}</p>
                  <p className="mt-1 text-xs text-inkMuted">
                    {!available ? "Sold out" : Number.isFinite(item.remainingQuantity) ? `${item.remainingQuantity} available` : "Only with bakes"}
                  </p>
                </div>
              </div>
              {available ? (
                <div role="group" aria-label={`${item.name} quantity`} className="mt-3 flex flex-wrap gap-2">
                  {(item.quantityOptions || quantityOptions).map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      disabled={!hasBakes}
                      aria-pressed={quantity === qty}
                      onClick={() => onQuantityChange(item.id, quantity === qty ? 0 : qty)}
                      className={`max-sm:min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${quantity === qty ? "border-brandBrown bg-brandBrown text-white" : "border-[#DCCEBF] text-inkMuted hover:border-brandCinnamon disabled:cursor-not-allowed disabled:opacity-45"}`}
                    >
                      {qty} {qty === 1 ? item.quantityLabel || "item" : item.quantityLabelPlural || "items"}
                    </button>
                  ))}
                  {quantity > 0 ? (
                    <button type="button" onClick={() => onQuantityChange(item.id, 0)} aria-label={`Remove ${item.name}`} className="rounded-full px-3 py-2 text-xs text-brandBrown underline underline-offset-2">Remove</button>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
