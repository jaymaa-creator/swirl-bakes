import { useEffect, useRef, useState } from "react";
import useBodyScrollLock from "../../hooks/useBodyScrollLock";
import Lettering from "./Lettering";

const notices = [
  "Hey there Swirly Girly",
  "We wake and we bake every Saturday",
  "Small-batch bakes in Singapore",
  "Reserve early – limited batch",
];
const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Sheet({ title, onClose, children }) {
  const ref = useRef(null);
  useBodyScrollLock(true);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="heading"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget && !e.currentTarget.matches(":hover"))
          onClose();
      }}
    >
      <button id="close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <div id="content">
        <h2 id="heading">
          <Lettering>{title}</Lettering>
        </h2>
        {children}
      </div>
    </dialog>
  );
}

export default function ShopHeader({ basketQuantity, onBag, onReceipt }) {
  const [paused, setPaused] = useState(reduceMotion);
  const [open, setOpen] = useState(false);
  const navigate = (id) => {
    setOpen(false);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  };
  return (
    <>
      <button
        className={paused ? "notice still" : "notice"}
        data-notice={notices[0]}
        aria-describedby="announcements"
        aria-label={
          paused
            ? "Play scrolling announcements"
            : "Pause scrolling announcements"
        }
        onClick={() => setPaused(!paused)}
      >
        <span className="track">
          {[0, 1, 2, 3].map((i) => (
            <span
              className="messages"
              key={i}
              id={i === 0 ? "announcements" : undefined}
              aria-hidden={i !== 0}
            >
              {notices.map((message) => (
                <span key={message}>{message}</span>
              ))}
            </span>
          ))}
        </span>
      </button>
      <header>
        <button onClick={() => setOpen(true)} aria-label="Open menu">
          <svg viewBox="0 0 24 24">
            <path d="M1 8h22M1 16h22" />
          </svg>
        </button>
        <div className="identity">
          <img className="mascot" src="/logo.webp" alt="" />
          <div className="wordmark">
            <img src="/logo_stamp.png" alt="Swirl Girl" />
          </div>
        </div>
        <button
          id="bag"
          aria-label={
            basketQuantity
              ? `View order, ${basketQuantity} items`
              : "Choose your bakes"
          }
          onClick={onBag}
        >
          <svg viewBox="0 0 24 24">
            <path d="M4 7.5h16l1 14H3l1-14Z M8 10V6a4 4 0 0 1 8 0v4" />
          </svg>
          {basketQuantity > 0 && <span id="count">{basketQuantity}</span>}
        </button>
      </header>
      {open && (
        <Sheet title="Swirl Girl" onClose={() => setOpen(false)}>
          {Object.entries({
            original: "Saturday bakes",
            menu: "Bake menu",
            story: "About Swirl Girl",
            how: "Pickup & delivery",
            privacy: "Privacy",
          }).map(([id, label]) => (
            <button className="link" key={id} onClick={() => navigate(id)}>
              <Lettering>{label}</Lettering>
            </button>
          ))}
          {onReceipt && (
            <button className="link" onClick={onReceipt}>
              View receipt
            </button>
          )}
        </Sheet>
      )}
    </>
  );
}
