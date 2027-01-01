export default function Lettering({ children }) {
  return String(children ?? "")
    .split(/(\bswirl girl\b|\bswirls?\b)/gi)
    .map((word, i) => {
      if (i % 2 === 0) return word;
      const full = word.includes(" ");
      return (
        <span
          key={i}
          className={
            "brand-script" +
            (full ? " full" : /s$/i.test(word) ? " plural" : "")
          }
        >
          {full ? (
            <span className="wordmark">
              <img alt="" src="/logo_stamp.png" />
            </span>
          ) : (
            <img alt="" src="/saturday/lettering.svg" />
          )}
          <span className="readable">{word}</span>
        </span>
      );
    });
}
