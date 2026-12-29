import { Children, useRef, useState } from "react";

export default function BakeCarousel({ title, date, children, compact, onToggle }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const count = Children.count(children);

  function goTo(position) {
    const rail = track.current;
    const card = rail.children[position];
    if (!card) return;
    rail.scrollTo({
      left: card.offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function updatePosition() {
    const rail = track.current;
    const nearest = [...rail.children].reduce((best, card, i) =>
      Math.abs(card.offsetLeft - rail.scrollLeft) < Math.abs(rail.children[best].offsetLeft - rail.scrollLeft) ? i : best, 0);
    setIndex(nearest);
  }

  return (
    <div aria-label={title} role="region" aria-roledescription={compact ? undefined : "carousel"}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          {date && <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brandBrown">{date}</p>}
          <h2 className="mt-1 text-3xl leading-tight">{title}</h2>
        </div>
      </div>
      {count > 1 && <div className="mb-3 flex items-center justify-between gap-1">
        <button type="button" onClick={() => { setIndex(0); onToggle(); }} aria-controls="weekly-bakes"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D8C6B4] bg-surface px-3 text-sm font-semibold text-brandBrown">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d={compact ? "M1 2h10v12H1z M14 2v12" : "M1 3h2m2 0h10M1 8h2m2 0h10M1 13h2m2 0h10"} />
          </svg>
          {compact ? "Card view" : "List view"}
        </button>
        <span role="status" className="text-xs text-inkMuted">{compact ? `${count} bakes` : `${index + 1} / ${count}`}</span>
        {!compact && <div className="flex shrink-0 gap-1">
          {[-1, 1].map((step) => (
            <button type="button" key={step} aria-label={step < 0 ? "Previous bake" : "Next bake"}
              aria-controls="weekly-bakes" disabled={index + step < 0 || index + step >= count}
              onClick={() => goTo(index + step)}
              className="grid h-11 w-11 place-items-center rounded-full border border-[#D8C6B4] text-brandBrown disabled:opacity-35">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d={step < 0 ? "m14 5-7 7 7 7" : "m10 5 7 7-7 7"} />
              </svg>
            </button>
          ))}
        </div>}
      </div>}
      <div id="weekly-bakes" key={compact ? "list" : "cards"} className={compact ? "grid gap-3" : "bake-rail"}
        ref={track} onScroll={compact ? undefined : updatePosition}>{children}</div>
    </div>
  );
}
