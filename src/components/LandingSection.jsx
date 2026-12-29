import { useEffect, useRef, useState } from "react";
import HeroCropPreview from "./HeroCropPreview";
import { getCropPreview } from "../lib/heroCropPreview";
import CutoffCountdown from "./CutoffCountdown";
import { formatSgDate, getCutoffForSaturday } from "../lib/dates";

export default function LandingSection({ brand, batchDate, batchLabel, mobile }) {
  const [preview, setPreview] = useState(() =>
    typeof window === "undefined" ? null : getCropPreview(new URL(window.location.href))
  );
  const phoneVideo = mobile || Boolean(preview);
  const heroVideoRef = useRef(null);
  useEffect(() => {
    if (!heroVideoRef.current) return;
    heroVideoRef.current.playbackRate = phoneVideo ? 1 : 0.5;
  }, [phoneVideo]);

  return (
    <section
      className={preview ? "mx-auto sm:max-w-[422px] px-4 pb-2 pt-4" : "mx-auto max-w-6xl px-4 pb-2 pt-4 sm:pb-16 sm:pt-16"}
      style={{
        background:
          "radial-gradient(circle at 20% 10%, rgba(196,122,58,0.08), transparent 60%)",
      }}
    >
      <div className="relative overflow-hidden rounded-card border border-line bg-surface shadow-card" data-reveal>
        <video
          ref={heroVideoRef}
          src={phoneVideo ? "/hero-mobile.webm" : "/hero-video-opt.webm"}
          className={preview ? "block aspect-video w-full object-cover" : "h-[clamp(260px,44svh,385px)] w-full object-cover sm:h-auto sm:aspect-[16/9]"}
          style={preview ? { objectPosition: `50% ${preview.position}%` } : undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={phoneVideo ? "/hero-mobile-poster.jpg" : "/hero-poster.jpg"}
          aria-hidden="true"
        />
        {preview ? (
          <div className={preview.overlay
            ? "absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/20 to-transparent p-4 text-white"
            : "px-4 py-3 text-ink"}>
            <h1 className="text-[clamp(1.35rem,6vw,1.65rem)] leading-tight">Saturday bakes from Joo Chiat.</h1>
            <p className="mt-1 text-sm font-medium">{batchLabel ? `Next bake · ${batchLabel}` : "Checking the next bake…"}</p>
          </div>
        ) : mobile ? (
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/5 to-transparent p-5 text-white">
            <h1 className="max-w-[15ch] text-[2.35rem] leading-[1.02]">Saturday bakes from Joo Chiat.</h1>
            <p className="mt-2 text-sm font-medium">{batchLabel ? `Next bake · ${batchLabel}` : "Checking the next bake…"}</p>
          </div>
        ) : <>
        <div className="absolute inset-0 bg-gradient-to-b from-brandBrown/20 via-brandBrown/30 to-brandBrown/45" />
        <div className="absolute inset-0 flex items-end sm:items-center">
          <div className="flex w-full justify-center px-3 pb-3 sm:px-8 sm:pb-0 lg:px-10">
            <div className="w-full rounded-[24px] border border-white/24 bg-white/10 p-4 shadow-[0_16px_40px_rgba(43,33,27,0.2)] backdrop-blur-sm sm:max-w-3xl sm:rounded-[28px] sm:p-6 lg:p-8">
              <div className="mb-4 hidden sm:mb-5 sm:block">
                <img
                  src="/logo.webp"
                  alt="Swirl Girl main logo"
                  className="h-16 w-16 rounded-full object-cover sm:h-20 sm:w-20"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <h1 className="mt-0 max-w-3xl text-[1.8rem] leading-[0.98] text-white sm:mt-5 sm:text-5xl">
                {brand.tagline}
              </h1>
              <p className="mt-3 max-w-2xl text-[0.88rem] leading-relaxed text-white/95 sm:mt-4 sm:text-[1.12rem]">
                {batchLabel ? (
                  <>
                    Next bake: {batchLabel}.
                    <br />
                    Pre-order by {formatSgDate(getCutoffForSaturday(batchDate))}, 10pm SGT.
                  </>
                ) : (
                  "Checking the next available bake..."
                )}
              </p>
              <CutoffCountdown batchDate={batchDate} batchLabel={batchLabel} />
              <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-white/90 sm:text-sm">
                <span className="rounded-full bg-white/12 px-3 py-1.5">{brand.originLabel}</span>
              </div>
            </div>
          </div>
        </div>
        </>}
      </div>
      {preview && <HeroCropPreview settings={preview} onChange={setPreview} />}
    </section>
  );
}
