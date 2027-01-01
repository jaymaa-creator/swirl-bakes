const testimonials = [
  "I think I may have found my new favorite cinnamon roll 🧡",
  "the only regret we have was not buying more 😭😭",
  "Perf ratio of sweet but not too sweet and the frosting is unreal",
];

export default function Testimonials() {
  return (
    <section aria-labelledby="testimonials-heading" className="guestbook">
      <h2 id="testimonials-heading">
        <span className="sr-only">Testimonials</span>
        <span aria-hidden="true">From our <em>customers</em></span>
      </h2>
      <div>
        {testimonials.map((quote) => (
          <blockquote key={quote}>“{quote}”</blockquote>
        ))}
      </div>
    </section>
  );
}
