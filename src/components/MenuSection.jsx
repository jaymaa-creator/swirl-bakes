import { useMemo, useState } from "react";
import { ALLERGEN_NAMES } from "../config/products";
import { money } from "../lib/pricing";

import BakeCarousel from "./BakeCarousel";
import BakeQuantity from "./BakeQuantity";
import { mobileBakeCopy } from "../lib/mobileBakeCopy";

function showPhotoFallback(event) {
  const image = event.currentTarget;
  if (image.getAttribute("src") === "/logo.webp") return;
  image.src = "/logo.webp";
  image.alt = "";
  image.style.objectFit = "contain";
  image.style.backgroundColor = "#F8EDE0";
}

const testimonials = [
  "I think I may have found my new favorite cinnamon roll 🧡",
  "the only regret we have was not buying more 😭😭",
  "Perf ratio of sweet but not too sweet and the frosting is unreal",
];

function MenuGrid({ children }) {
  return <div className="mt-8 grid gap-5 lg:grid-cols-2">{children}</div>;
}

export default function MenuSection({
  menu,
  merch = false,
  mobile = false,
  currentWeek = true,
  hasSelectedBakes = false,
  quantityOptions,
  form,
  setForm,
  menuStatus,
  allergenDisclaimer,
  onRetry,
  batchLabel,
  showFollowingBatch,
  followingBatchLabel,
  onShowFollowingBatch,
  canOrderFollowingBatch,
}) {
  const [listView, setListView] = useState(false);
  const visibleItems = useMemo(
    () => [
      ...menu.filter((item) => item.special === true && item.available !== false),
      ...menu.filter((item) => item.special !== true || item.available === false),
    ],
    [menu]
  );

  if (menuStatus !== "ready") {
    const isLoading = menuStatus === "loading";

    return (
      <section
        id={merch ? "merch" : "menu"}
        className="mx-auto max-w-6xl rounded-[28px] bg-[#F3ECE4] px-4 py-12 sm:py-16"
        style={{
          background:
            "radial-gradient(circle at 85% 15%, rgba(196,122,58,0.08), transparent 58%)",
        }}
      >
        <div className="max-w-5xl">
          <div className="max-w-3xl" data-reveal="left">
            <div className="text-xs uppercase tracking-[0.2em] text-inkMuted">{merch ? "Merch" : "Menu"}</div>
            <h2 className="mt-2 text-3xl text-ink sm:text-4xl">
              Next available bake
            </h2>
            <p className="mt-3 text-sm leading-7 text-inkMuted sm:text-[1rem]">
              Choose your bakes, then reserve the next available batch.
            </p>
          </div>
          <div className="mt-8 rounded-3xl border border-line bg-surface px-5 py-7 text-sm text-inkMuted shadow-[0_8px_24px_rgba(90,56,37,0.08)]">
            {isLoading ? (
              "Loading the live menu..."
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>We could not load the live menu.</span>
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded-full border border-brandBrown px-4 py-2 text-xs font-semibold text-brandBrown transition-colors hover:bg-brandBrown hover:text-white"
                >
                  Retry menu
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  const carousel = mobile && !merch;
  const compact = carousel && listView && visibleItems.length > 1;
  const Layout = carousel ? BakeCarousel : MenuGrid;
  return (
    <section
      id={merch ? "merch" : "menu"}
      className={`mx-auto max-w-6xl rounded-[28px] bg-[#F3ECE4] px-4 sm:py-16 ${carousel ? "scroll-mt-24 py-3" : "py-12"}`}
      style={{
        background:
          "radial-gradient(circle at 85% 15%, rgba(196,122,58,0.08), transparent 58%)",
      }}
    >
      <div className="max-w-5xl">
        {!carousel && <div className="max-w-3xl">
          <div className="text-xs uppercase tracking-[0.2em] text-inkMuted">{merch ? "Merch" : "Menu"}</div>
          <h2 className="mt-2 text-3xl text-ink sm:text-4xl">
            {merch ? "Swirl Girl Swag" : batchLabel ? `Bakes for ${batchLabel}` : "Next available bake"}
          </h2>
          {!merch && <p className="mt-3 text-sm leading-7 text-inkMuted sm:text-[1rem]">
            {`Choose your bakes, then reserve the ${batchLabel || "next Saturday"} batch.`}
          </p>}
        </div>}

        {showFollowingBatch ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#D8D7D4] bg-[#F0EFED] px-5 py-4 text-sm text-[#5F5E5A]">
            <span>This week is sold out. Pre-order for {followingBatchLabel} instead.</span>
            <button
              type="button"
              onClick={onShowFollowingBatch}
              className="rounded-full bg-brandBrown px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-px"
            >
              View next week
            </button>
          </div>
        ) : null}

        <Layout compact={compact} onToggle={() => setListView(!compact)} key={batchLabel} date={batchLabel?.replace(/,? \d{4}$/, "")} title={currentWeek ? "This week’s bakes" : "Upcoming bakes"}>
          {visibleItems.map((m) => {
            const quantityChoices = m.quantityOptions || quantityOptions;
            const isAvailable = m.available !== false;
            const isFeatured = m.special === true && isAvailable;

            const priceAndQuantity = carousel && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-ink">{money(m.priceSgd)} <span className="font-normal text-inkMuted">{m.unitLabel || "each"}</span></div>
                {isAvailable && <BakeQuantity item={m} choices={quantityChoices} quantity={Number(form.items[m.id] || 0)}
                  onChange={(value) => setForm((f) => ({ ...f, items: { ...f.items, [m.id]: value } }))} />}
              </div>
            );
            const description = (
              <>
                  <p className="mt-3 text-sm leading-relaxed text-inkMuted">{carousel ? mobileBakeCopy(m.note) : m.note}</p>
                  {m.ingredients ? (
                    <div className="mt-4 rounded-card bg-cream px-3 py-3 text-xs leading-5 text-inkMuted">
                      <span className="font-semibold text-ink">Ingredients: </span>
                      {m.ingredients.join(", ")}
                    </div>
                  ) : null}
              </>
            );

            if (compact) return (
              <article key={m.id} data-product-id={m.id} className="rounded-2xl border border-line bg-surface p-3">
                <div className="flex items-center gap-3">
                  <img src={m.image || "/logo.webp"} alt="" onError={showPhotoFallback} loading="lazy" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0">
                    {(isFeatured || !isAvailable || m.badge) && <p className="text-xs font-semibold text-brandBrown">
                      {!isAvailable ? "Sold out for this bake" : isFeatured ? "Weekly special" : m.badge}
                    </p>}
                    <h3 className="text-xl leading-tight [overflow-wrap:anywhere]">{m.name}</h3>
                  </div>
                </div>
                {priceAndQuantity}
                {(m.note || m.ingredients || m.allergens) && <details>
                  <summary className="cursor-pointer py-3 text-sm font-medium text-brandBrown">Bake details{m.allergens ? " & allergens" : ""}</summary>
                  {description}
                  {m.allergens && <p className="mt-2 text-sm text-inkMuted">{m.allergens}</p>}
                </details>}
                {!isAvailable && canOrderFollowingBatch && <button type="button" onClick={onShowFollowingBatch}
                  className="min-h-11 text-sm font-semibold text-brandBrown underline">Order for {followingBatchLabel}</button>}
              </article>
            );

            return (
              <div
                key={m.id}
                data-product-id={m.id}
                className={`overflow-hidden rounded-3xl border bg-surface shadow-[0_8px_24px_rgba(90,56,37,0.08)] ${
                  isFeatured ? "lg:col-span-2 lg:grid lg:grid-cols-2 border-[#E7C5A3]" : isAvailable ? "border-line" : "border-[#E7C5A3] bg-[#FFF9F2]"
                }`}
              >
                {isFeatured ? (
                  <div className="bake-special border-b border-[#E7C5A3] bg-[linear-gradient(120deg,#FFF7E9,#F4C98C)] px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-brandBrown lg:col-span-2">
                    Weekly special
                  </div>
                ) : null}
                {m.image ? (
                  <div className="relative">
                    <img
                      src={m.image}
                      alt={m.imageAlt}
                      onError={carousel ? showPhotoFallback : undefined}
                      className="bake-photo aspect-[4/3] w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                    {!isAvailable ? (
                      <>
                        <div className="pointer-events-none absolute inset-0 bg-[#5A3825]/[0.12] backdrop-blur-[4px]" />
                        <div className="pointer-events-none absolute right-3 top-3 w-1/4 min-w-20 max-w-32">
                          <img
                            src="/sold-out-sticker.png"
                            alt={merch ? "Swirl Girl says sold out" : "Swirl Girl says sold out for this bake"}
                            className="w-full rounded-full border-4 border-[#FFF7EB] shadow-[0_8px_20px_rgba(66,35,18,0.24)]"
                          />
                          <div className="relative -mt-2 ml-[-22%] rounded-2xl border border-[#E7C5A3] bg-[#FFF1DF] px-2 py-1.5 text-center text-[10px] font-semibold leading-tight text-brandBrown shadow-[0_3px_8px_rgba(90,56,37,0.12)] sm:text-xs">
                            <span className="absolute -top-1 right-[22%] h-2.5 w-2.5 rotate-45 border-l border-t border-[#E7C5A3] bg-[#FFF1DF]" />
                            <span className="relative">{merch ? "Sold out" : "Sold out for this bake"}</span>
                          </div>
                        </div>
                      </>
                    ) : null}
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#F8E5CE,transparent_42%),linear-gradient(135deg,#EAD9C9,#F9F3EC)] px-6 text-center">
                    <div>
                      <img src="/logo.webp" alt="" className="mx-auto h-16 w-16 rounded-full object-cover" />
                      <div className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-brandBrown">Photo coming soon</div>
                    </div>
                  </div>
                )}
                <div className={`min-w-0 ${carousel ? "px-4 py-4" : "px-5 py-6"} ${isFeatured ? "lg:self-center lg:px-8 lg:py-8" : ""}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-2xl text-ink">{m.name}</div>
                    </div>
                    {isAvailable && !isFeatured && (m.special || m.badge) ? (
                      <span className="rounded-full bg-[#F7EBDD] px-3 py-1 text-xs font-semibold text-brandBrown">
                        {m.special ? "Weekly special" : m.badge}
                      </span>
                    ) : null}
                  </div>
                  {priceAndQuantity}
                  {description}
                  {!carousel && <><div className="mt-4 text-sm font-semibold text-ink">{money(m.priceSgd)} {m.unitLabel || "each"}</div>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {isAvailable ? quantityChoices.map((qty) => {
                      const isSelected = Number(form.items[m.id] || 0) === qty;
                      return (
                        <button
                          key={`${m.id}-${qty}`}
                          type="button"
                          disabled={!isAvailable || (merch && !hasSelectedBakes)}
                          onClick={() => {
                            if (merch && !hasSelectedBakes) return;
                            const nextQuantity = Number(form.items[m.id] || 0) === qty ? 0 : qty;
                            setForm((f) => ({
                              ...f,
                              items: {
                                ...f.items,
                                [m.id]: nextQuantity,
                              },
                            }));
                          }}
                          className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                            isSelected
                              ? "border-brandBrown bg-brandBrown text-white"
                              : "border-[#DCCEBF] bg-transparent text-inkMuted hover:border-brandCinnamon disabled:cursor-not-allowed disabled:opacity-45"
                          }`}
                          aria-pressed={isSelected}
                        >
                          {qty} {qty === 1 ? m.quantityLabel || "item" : m.quantityLabelPlural || "items"}
                        </button>
                      );
                    }) : null}
                  </div></>}
                  {merch ? (
                    <p className="mt-4 text-xs text-inkMuted">
                      {!isAvailable ? "Sold out" : !hasSelectedBakes ? "Choose your bakes first to add a tote." : `${m.remainingQuantity} available`}
                    </p>
                  ) : null}
                  {!isAvailable && canOrderFollowingBatch ? (
                    <button
                      type="button"
                      onClick={onShowFollowingBatch}
                      className="mt-5 rounded-full bg-brandBrown px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-px"
                    >
                      Order for {followingBatchLabel}
                    </button>
                  ) : null}
                  {m.allergens ? <div className="mt-4 text-xs text-inkMuted">{m.allergens}</div> : null}
                </div>
              </div>
            );
          })}
        </Layout>
        {carousel && <section aria-labelledby="testimonials-heading" className="-mx-4 mt-2 border-t border-[#e6d7c8] bg-[#fcf8f1] px-[26px] pb-8 pt-[26px]">
          <h2 id="testimonials-heading" className="flex items-center gap-2 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-[#76543e]">
            <span aria-hidden="true" className="h-0.5 w-6 bg-[#b07952]" />
            Testimonials
          </h2>
          <div className="mt-4 divide-y divide-[#e6d7c8]">
            {testimonials.map(quote => (
              <blockquote key={quote} className="py-[19px] font-display text-[29px] leading-[1.17] tracking-[-0.025em] text-[#452f25] [text-wrap:pretty] first:pt-0 last:pb-0">
                “{quote}”
              </blockquote>
            ))}
          </div>
        </section>}
        {allergenDisclaimer ? (
          <p className="mt-6 max-w-4xl text-xs leading-6 text-inkMuted">
            Baked in a home kitchen. Allergens present in the kitchen may include:{" "}
            {ALLERGEN_NAMES.map((name, i) => (
              <span key={name}>
                <strong className="font-semibold text-ink">{name}</strong>
                {i < ALLERGEN_NAMES.length - 1 ? ", " : ". "}
              </span>
            ))}
            We cannot guarantee any item is free from cross-contamination. Please let us know of any allergies in your order notes.
          </p>
        ) : null}
      </div>
    </section>
  );
}
