import { useRef, useState } from "react";
import Lettering from "./Lettering";
import { Sheet } from "./ShopHeader";
import { money } from "../../lib/pricing";
import { mobileBakeCopy } from "../../lib/mobileBakeCopy";
import { ALLERGEN_DISCLAIMER, QUANTITY_OPTIONS } from "../../config/products";

function Photo({ item }) {
  return (
    <img
      src={item.image || "/logo.webp"}
      loading="lazy"
      alt={item.imageAlt || item.name}
      onError={({ currentTarget: img }) => {
        if (img.getAttribute("src") !== "/logo.webp") img.src = "/logo.webp";
      }}
    />
  );
}

function Details({ item }) {
  return (
    <>
      {item.note && (
        <p>
          <Lettering>{mobileBakeCopy(item.note)}</Lettering>
        </p>
      )}
      {item.ingredients?.length > 0 && (
        <p>Ingredients: {item.ingredients.join(", ")}</p>
      )}
      {item.allergens && <small>{item.allergens}</small>}
    </>
  );
}

function Quantity({ item, form, setForm }) {
  const choices = item.quantityOptions ?? QUANTITY_OPTIONS;
  if (item.available === false || !choices.length)
    return <strong className="sold">Sold out</strong>;
  const quantity = Number(form.items[item.id] || 0);
  const index = choices.indexOf(quantity);
  function set(value) {
    setForm((current) => ({
      ...current,
      items: { ...current.items, [item.id]: value },
      bananaChocolateChips:
        item.id === "banana-bread" && !value
          ? false
          : current.bananaChocolateChips,
    }));
  }
  return (
    <div data-step={item.id} role="group" aria-label={item.name}>
      {quantity > 0 && (
        <>
          <button
            aria-label={`Remove one ${item.name}`}
            onClick={() => set(choices[index - 1] || 0)}
          >
            −
          </button>
          <span aria-live="polite">{quantity}</span>
        </>
      )}
      <button
        aria-label={
          quantity ? `Add one ${item.name}` : `Add ${item.name} to bag`
        }
        disabled={index === choices.length - 1}
        onClick={() => set(choices[index + 1])}
      >
        +
      </button>
    </div>
  );
}

function Price({ item }) {
  return (
    <div className="price">
      <strong>{money(item.priceSgd)}</strong> {item.unitLabel || "each"}
    </div>
  );
}

export default function BakeMenu({
  menu,
  menuStatus,
  form,
  setForm,
  batchLabel,
  batchKey,
  onRetry,
  followingBatchLabel,
  onShowFollowingBatch,
  onBag,
}) {
  const [list, setList] = useState(false);
  const [index, setIndex] = useState(0);
  const [detailId, setDetailId] = useState(null);
  const rail = useRef(null);
  const products = menu
    .filter((item) => item.kind !== "merch")
    .sort((a, b) => Number(!!b.special) - Number(!!a.special));
  const detail = products.find((item) => item.id === detailId);
  const ready = menuStatus === "ready" && !!batchKey;
  const soldOut =
    products.length > 0 && products.every((item) => item.available === false);
  function move(step) {
    const card = rail.current.children[index + step];
    if (card)
      rail.current.scrollTo({
        left: card.offsetLeft,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  function updatePosition({ currentTarget: track }) {
    if (list || !track.children.length) return;
    const offset = (el) => Math.abs(el.offsetLeft - track.scrollLeft);
    setIndex(
      Array.from(track.children).reduce(
        (best, card, i) =>
          offset(card) < offset(track.children[best]) ? i : best,
        0,
      ),
    );
  }
  const next = followingBatchLabel && (
    <button className="link" onClick={onShowFollowingBatch}>
      View bakes for {followingBatchLabel}
    </button>
  );
  return (
    <section id="menu" aria-label="Bake menu" className={list ? "list" : ""}>
      <div className="menu-heading">
        <div>
          <div className="eyebrow">Menu</div>
          <h2>
            {ready ? (
              <>
                Bakes for{" "}
                <em>
                  <time dateTime={batchKey}>
                    {batchLabel.replace(/,? \d{4}$/, "")}
                  </time>
                </em>
              </>
            ) : (
              "Upcoming bakes"
            )}
          </h2>
        </div>
        {ready && products.length > 1 && (
          <button
            id="layout"
            aria-controls="bakes"
            onClick={() => {
              setList(!list);
              setIndex(0);
            }}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              {list ? <path d="M2 3h12v14H2z M18 3v14" /> : <path d="M2 4h2m3 0h11M2 10h2m3 0h11M2 16h2m3 0h11" />}
            </svg>
            {list ? "Card view" : "List view"}
          </button>
        )}
      </div>
      {!ready ? (
        menuStatus === "loading" ? (
          <p role="status">Loading the live menu…</p>
        ) : (
          <div role="alert">
            We couldn’t load the menu.{" "}
            <button className="link" onClick={onRetry}>
              Retry menu
            </button>
          </div>
        )
      ) : (
        <>
          {!products.length && <p>No bakes are available for this date.</p>}
          {soldOut && <div>This batch is sold out. {next}</div>}
          {!list && products.length > 1 && (
            <div className="browse">
              <button
                aria-label="Previous bake"
                disabled={index === 0}
                onClick={() => move(-1)}
              >
                ←
              </button>
              <span role="status">
                <i aria-hidden="true" style={{ "--progress": (index + 1) / products.length }} />
                {index + 1} / {products.length}
              </span>
              <button
                aria-label="Next bake"
                disabled={index >= products.length - 1}
                onClick={() => move(1)}
              >
                →
              </button>
            </div>
          )}
          <div
            id="bakes"
            key={list ? "list" : "cards"}
            ref={rail}
            className="products"
            onScroll={updatePosition}
          >
            {products.map((item) => (
              <article
                className="product"
                data-product-id={item.id}
                key={item.id}
              >
                <button
                  className="photo"
                  aria-label={`View ${item.name} details`}
                  onClick={() => setDetailId(item.id)}
                >
                  <Photo item={item} />
                </button>
                <div className="name">
                  {item.special && item.available !== false && (
                    <span className="special">Weekly special</span>
                  )}
                  <h3>
                    <Lettering>{item.name}</Lettering>
                  </h3>
                </div>
                <Price item={item} />
                <Quantity item={item} form={form} setForm={setForm} />
                <details open={!list}>
                  <summary>Bake details &amp; allergens</summary>
                  <Details item={item} />
                  {item.available === false && !soldOut && next}
                </details>
              </article>
            ))}
          </div>
          {detail && (
            <Sheet title={detail.name} onClose={() => setDetailId(null)}>
              <Photo item={detail} />
              <Details item={detail} />
              <div className="purchase">
                <Price item={detail} />
                <Quantity item={detail} form={form} setForm={setForm} />
              </div>
              {products.some((item) => form.items[item.id] > 0) && (
                <button
                  className="link"
                  onClick={() => {
                    setDetailId(null);
                    onBag();
                  }}
                >
                  View order
                </button>
              )}
            </Sheet>
          )}
        </>
      )}
      <p className="allergens">{ALLERGEN_DISCLAIMER}</p>
    </section>
  );
}
