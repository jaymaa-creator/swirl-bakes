import { useEffect, useState } from "react";

import { LOADING_WORDS, LOADING_WORD_MS } from "../config/checkoutLoading";

export function LoadingWords() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setIndex(i => (i + 1) % LOADING_WORDS.length), LOADING_WORD_MS);
    return () => window.clearInterval(timer);
  }, []);
  return <span aria-hidden="true" className="font-semibold text-brandBrown">{LOADING_WORDS[index]}</span>;
}

export default function BunProgress({ count = 3, label = "Waiting for order confirmation" }) {
  return (
    <div role="progressbar" aria-label={label} style={{ height: "calc(36px + var(--hop-height, 40px))" }} className="relative my-3 overflow-hidden border-b-4 border-brandCinnamon/40">
      <div className="absolute inset-x-0 bottom-0">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="receipt-bun absolute bottom-0 inline-flex w-8 text-brandBrown"
            style={{ left: `calc(${(i + 0.5) * 100 / count}% - 16px)`, "--phase": -(i + 0.5) / count, "--hop-delay": `${-i * 0.17}s` }}>
            <span className="receipt-bun-hop" aria-hidden="true">
              <img src="/saturday/cinnamon-bun.svg" width="32" height="32" alt="" className="cinnamon-loader__rotor" />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
