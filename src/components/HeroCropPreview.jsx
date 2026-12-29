import { useState } from "react";

export default function HeroCropPreview({ settings, onChange }) {
  const [copied, setCopied] = useState(false);

  function update(patch) {
    const next = { ...settings, ...patch };
    const url = new URL(window.location.href);
    url.searchParams.set("crop", String(next.position));
    if (next.overlay) url.searchParams.set("caption", "overlay");
    else url.searchParams.delete("caption");
    window.history.replaceState(window.history.state, "", url);
    setCopied(false);
    onChange(next);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      window.prompt("Copy this preview link", window.location.href);
    }
  }

  return (
    <div className="mt-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-brandBrown">
      <label className="flex items-center justify-between font-semibold" htmlFor="crop-position">
        16:9 mobile crop <span>{settings.position}%</span>
      </label>
      <div className="flex items-center gap-3 text-xs">
        Top
        <input id="crop-position" className="h-11 min-w-0 flex-1 accent-brandBrown" type="range" min="0" max="100"
          value={settings.position} onChange={e => update({ position: Number(e.target.value) })} />
        Bottom
      </div>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={settings.overlay} onChange={e => update({ overlay: e.target.checked })}
          className="h-5 w-5 accent-brandBrown" />
        Show text over video
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a href="/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline">View storefront</a>
        <button type="button" onClick={copyLink} className="min-h-11 rounded-full bg-brandBrown px-4 font-semibold text-white">
          {copied ? "Link copied" : "Copy preview link"}
        </button>
      </div>
    </div>
  );
}
