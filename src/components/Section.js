/** A paper section: "§n" and its name in the margin column, content in the body column. */
export default function Section({ num, name, id, flush = false, children, className = "" }) {
  return (
    <section id={id} className={`wrap sec${flush ? " sec--flush" : ""} ${className}`} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="sec-head">
        {num !== undefined && <span className="sec-num">§{num}</span>}
        {name && <span className="sec-name" id={id ? `${id}-h` : undefined}>{name}</span>}
      </div>
      <div className="sec-body">{children}</div>
    </section>
  );
}
