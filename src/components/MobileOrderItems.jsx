import Lettering from "./saturday/Lettering";
import BakeQuantity from "./BakeQuantity";
import { calculateBakesTotalSgd, calculateLineTotalSgd, money } from "../lib/pricing";

export default function MobileOrderItems({ menu, form, addOnTotal, menuStatus, quantityOptions = [], onQuantityChange, chocolateOption, deliveryMinimum, onBrowse, inlineMenu, bakeWindowLabel }) {
  const selected = menu.filter((item) => item.available !== false && Number(form.items[item.id]) > 0);
  const remaining = deliveryMinimum - calculateBakesTotalSgd(form, menu);
  return (
    <section id="order-items" tabIndex={-1} className="rounded-card border border-line bg-surface p-4" aria-label="Selected items">
      <div className="bag-heading"><h2>Your bag</h2><span>{bakeWindowLabel}</span></div>
      {menuStatus === "ready" && selected.length > 0 ? (
        <ul className="mt-2 divide-y divide-line">
          {selected.map((item) => {
            const quantity = form.items[item.id];
            const chips = item.id === "banana-bread" ? addOnTotal : 0;
            return <li key={item.id} className="py-2 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <span className="font-semibold">{quantity} × <Lettering>{item.name}</Lettering></span>
                  {item.orderDescription && <div className="mt-0.5 text-xs text-inkMuted">{item.orderDescription}</div>}
                  {chips > 0 && <div className="text-xs text-inkMuted">With chocolate chips</div>}
                </div>
                <span className="shrink-0 font-semibold">{money(calculateLineTotalSgd(item, quantity) + chips)}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <BakeQuantity item={item} choices={item.quantityOptions || quantityOptions} quantity={Number(quantity)}
                  onChange={(value) => onQuantityChange(item.id, value)} />
                {item.id === "banana-bread" && chocolateOption}
              </div>
            </li>;
          })}
        </ul>
      ) : <p className="mt-2 text-sm text-inkMuted">{menuStatus === "ready" ? "Your bag is empty." : "Checking the current menu and prices."}</p>}
      {menuStatus === "ready" && <>
        {selected.length > 0 && remaining > 0 && <p className="mt-2 text-sm text-inkMuted" role="status">
          Add {money(remaining)} more in bakes for delivery.
        </p>}
        {inlineMenu && menu.some(item => item.kind !== "merch" && !form.items[item.id]) ? (
          <details className="more-bakes">
            <summary className="cursor-pointer py-3 text-sm font-semibold text-brandBrown">Add more bakes</summary>
            {menu.filter(item => item.kind !== "merch" && !form.items[item.id]).map(item => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div><Lettering>{item.name}</Lettering> · {money(item.priceSgd)} {item.unitLabel || "each"}</div>
                {item.available === false ? <span>Sold out</span> :
                  <BakeQuantity item={item} choices={item.quantityOptions || quantityOptions} quantity={0}
                    compact onChange={value => onQuantityChange(item.id, value)} />}
              </div>
            ))}
          </details>
        ) : <button type="button" onClick={onBrowse} className="min-h-11 text-sm font-semibold text-brandBrown underline underline-offset-4">
          {selected.length && !inlineMenu ? "Add more bakes" : "Back to menu"}
        </button>}
      </>}
    </section>
  );
}
