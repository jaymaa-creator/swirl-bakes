export default function FaqSection({ faq }) {
  return (
    <section className="shop-fold">
      <details className="group">
        <summary>
          <span>FAQ</span><span className="text-2xl font-normal text-brandBrown transition-transform group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <div className="grid gap-3 pb-6 lg:grid-cols-2">
          {faq.map((f) => <div key={f.q} className="py-2 pr-4"><div className="text-sm font-semibold">{f.q}</div><div className="mt-2 text-sm leading-relaxed text-inkMuted">{f.a}</div></div>)}
        </div>
      </details>
    </section>
  );
}
