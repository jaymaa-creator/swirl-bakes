import { useEffect, useRef, useState } from "react";

import Lettering from "./Lettering";
import BRAND from "../../config/brand";

export default function SaturdayHero() {
  const rail = useRef(null);
  const video = useRef(null);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const film = video.current;
    function play() {
      if (slide !== 0 || paused || document.hidden) film.pause();
      else
        film.play().catch((error) => {
          if (error.name === "NotAllowedError") setPaused(true);
        });
    }
    play();
    document.addEventListener("visibilitychange", play);
    return () => document.removeEventListener("visibilitychange", play);
  }, [slide, paused]);
  return (
    <section id="original">
      <div className="media">
        <div
          className="rail"
          ref={rail}
          role="region"
          aria-label="Cinnamon Swirls gallery"
          onScroll={({ currentTarget: t }) =>
            setSlide(Math.round(t.scrollLeft / t.clientWidth))
          }
        >
          <video
            ref={video}
            playsInline
            muted
            loop
            preload="metadata"
            poster="/hero-mobile-poster.jpg"
            src="/hero-mobile.webm"
            aria-label="A tray of cinnamon swirls"
          />
          <img
            src="/cinnamon-rolls-opt.webp"
            alt="Two frosted swirls on a wooden board with cinnamon sticks"
          />
          <img
            src="/cinnamon-rolls-tray-opt.webp"
            alt="Nine hand-rolled swirls before baking"
          />
        </div>
        <div className="transport">
          <div className="pages">
            {["Cinnamon film", "Frosted swirls", "Baking tray"].map(
              (label, i) => (
                <button
                  key={label}
                  aria-label={label}
                  aria-current={slide === i}
                  onClick={() =>
                    rail.current.scrollTo({
                      left: i * rail.current.clientWidth,
                      behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)",
                      ).matches
                        ? "instant"
                        : "smooth",
                    })
                  }
                />
              ),
            )}
          </div>
          {slide === 0 && (
            <button
              id="motion"
              aria-label={paused ? "Play video" : "Pause video"}
              onClick={() => setPaused(!paused)}
            >
              <svg viewBox="0 0 24 24">
                <path d={paused ? "M7 4l12 8-12 8Z" : "M8 5v14M16 5v14"} />
              </svg>
            </button>
          )}
        </div>
      </div>
      <div className="intro">
        <div className="hero-copy">
          <h1>
            Saturday bakes <em>from Joo Chiat.</em>
          </h1>
          <p>Pre-orders close Thursday at 10pm.</p>
        </div>
        <div className="fulfilment">
          <div>
            <strong>Joo Chiat pickup</strong>
            <small>11am to 3pm</small>
          </div>
          <div>
            <strong>S${BRAND.deliveryFeeSgd} delivery</strong>
            <small>On S${BRAND.deliveryMinimumSgd}+ of bakes</small>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Story({ batchLabel }) {
  return (
    <div className="bakery-info">
      <section id="story">
        <img src="/logo.webp" loading="lazy" alt="" />
        <div>
          <h2>
            About <Lettering>Swirl Girl</Lettering>
          </h2>
          <p>
            <Lettering>
              Small-batch Saturday bakes from Joo Chiat. Baked in a home
              kitchen, with our classic cinnamon swirls finished with cream
              cheese frosting.
            </Lettering>
          </p>
          <a href={BRAND.instagramUrl} target="_blank" rel="noreferrer">
            {BRAND.instagramHandle} ↗
          </a>
          {BRAND.instagramFeed.embeds.map(({ permalink, label }) => (
            <a key={permalink} href={permalink} target="_blank" rel="noreferrer">
              {label} ↗
            </a>
          ))}
        </div>
      </section>
      <section id="how">
        <h2>
          Joo Chiat <em>pickup</em>
        </h2>
        <p>
          Order by Thursday at 10pm. Collect on {batchLabel || "Saturday"}{" "}
          between 11am and 3pm. We’ll send the address once your order is
          confirmed.
        </p>
        <p>
          Delivery is S${BRAND.deliveryFeeSgd} with S${BRAND.deliveryMinimumSgd}{" "}
          or more in bakes.
        </p>
      </section>
    </div>
  );
}
