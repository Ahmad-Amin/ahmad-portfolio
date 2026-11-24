import clsx from "clsx";
import { FigureNote } from "@/components/blog/figure-note";

interface StatsProps {
  // Optional heading above the cards.
  title?: string;
  // "Value|Label" entries separated by semicolons, e.g. "28,945|developers surveyed;198|countries".
  // A string because next-mdx-remote blocks JS expressions in MDX; keep ";" and "|" out of the text.
  items: string;
  // Cards per row on wider screens, 2 to 5. A string for the same reason. Defaults to the
  // number of cards, capped at 4. Phones always show two per row.
  columns?: string;
  note?: string;
  source?: string;
}

// Written out in full so Tailwind can see every class.
const COLUMN_CLASS: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-5",
};

function parseItems(items: string): { value: string; label: string }[] {
  return items
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const cut = entry.indexOf("|");
      if (cut === -1) return null;
      const value = entry.slice(0, cut).trim();
      const label = entry.slice(cut + 1).trim();
      return value && label ? { value, label } : null;
    })
    .filter((row): row is { value: string; label: string } => row !== null);
}

// A row of big-number cards for headline figures, or for a worked calculation when the
// values carry operators ("× 20", "= $600"). Server component, no script. Each card reads
// as "value, then label" in the list.
export function Stats({ title, items, columns, note, source }: StatsProps) {
  const rows = parseItems(items);
  if (rows.length === 0) return null;
  const requested = Number(columns);
  const count = Number.isInteger(requested) && requested >= 2 && requested <= 5 ? requested : Math.min(Math.max(rows.length, 2), 4);

  return (
    <figure className="mt-8 rounded-xl border border-border bg-surface p-4 sm:p-6">
      {title && <figcaption className="text-base font-semibold text-foreground">{title}</figcaption>}
      <ul className={clsx("grid list-none grid-cols-2 gap-3 p-0", title && "mt-5", COLUMN_CLASS[count])}>
        {rows.map((row, index) => (
          <li key={`${row.value}-${index}`} className="rounded-lg border border-border bg-background/60 p-3 sm:p-4">
            <p className={clsx("font-semibold tracking-tight text-accent tabular-nums", count >= 5 ? "text-lg whitespace-nowrap" : "text-2xl")}>{row.value}</p>
            <p className="mt-1 text-sm leading-snug text-muted">{row.label}</p>
          </li>
        ))}
      </ul>
      <FigureNote note={note} source={source} />
    </figure>
  );
}
