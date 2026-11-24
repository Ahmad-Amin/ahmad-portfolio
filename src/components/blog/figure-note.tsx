// The "how to read it" and "Source: ..." line under every blog graphic.
export function FigureNote({ note, source }: { note?: string; source?: string }) {
  if (!note && !source) return null;
  return (
    <p className="mt-5 text-sm leading-relaxed text-muted">
      {note}
      {note && source ? " " : ""}
      {source && <span>Source: {source}.</span>}
    </p>
  );
}
