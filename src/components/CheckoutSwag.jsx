import BakeQuantity from "./BakeQuantity";
import Lettering from "./saturday/Lettering";
import { money } from "../lib/pricing";

export default function CheckoutSwag({ menu, items, hasBakes, quantityOptions, onQuantityChange }) {
  if (menu.length === 0) return null;

  return (
    <section aria-labelledby="checkout-swag-title" className="rounded-card border border-line bg-cream p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="checkout-swag-title" className="text-lg font-semibold text-brandBrown"><Lettering>Swirl Girl</Lettering> Swag</h2>
        <span className="rounded-full bg-surface px-3 py-1 text-xs text-inkMuted">Optional</span>
      </div>
      <p className="mt-2 text-sm font-medium text-brandBrown">Become a Swirly Girly</p>
      <p className="mt-1 text-xs leading-5 text-inkMuted">Collected or delivered with your bakes.</p>
      {!hasBakes ? <p className="mt-2 text-xs font-medium text-brandBrown">Choose your bakes first to add swag.</p> : null}
      <div className="mt-4 grid gap-3">
        {menu.map((item) => {
          const available = item.available !== false;
          const quantity = Number(items[item.id] || 0);
          return (
            <div key={item.id} data-product-id={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface sm:flex-row sm:items-center">
              {item.image ? (
                <img src={item.image} alt={item.imageAlt || item.name} loading="lazy" decoding="async"
                  onError={({ currentTarget }) => {
                    if (item.id === "tote-bag" && currentTarget.getAttribute("src") !== "/tote-bag.webp") {
                      currentTarget.src = "/tote-bag.webp";
                    } else currentTarget.hidden = true;
                  }}
                  className="aspect-[4/3] w-full shrink-0 object-cover sm:w-[48%]" />
              ) : null}
              <div className="min-w-0 flex-1 p-4 sm:p-5">
                <h3 className="text-xl font-medium text-ink">{item.name}</h3>
                {item.note ? <p className="mt-1 text-sm leading-5 text-inkMuted">{item.note}</p> : null}
                <p className="mt-1 text-sm font-semibold text-brandBrown">{money(item.priceSgd)} {item.unitLabel || "each"}</p>
                <p className="mt-1 text-xs text-inkMuted">
                  {!available ? "Sold out" : Number.isFinite(item.remainingQuantity) ? `${item.remainingQuantity} available` : "Only with bakes"}
                </p>
                {available ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <BakeQuantity item={item} choices={item.quantityOptions || quantityOptions}
                      compact disabled={!hasBakes} quantity={quantity}
                      onChange={value => onQuantityChange(item.id, value)} />
                    {quantity > 0 ? (
                      <button type="button" onClick={() => onQuantityChange(item.id, 0)} aria-label={`Remove ${item.name}`} className="rounded-full px-3 py-2 text-xs text-brandBrown underline underline-offset-2">Remove</button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
