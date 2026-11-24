import clsx from "clsx";

interface BarChartProps {
  title: string;
  // "Label:value" pairs, comma separated, e.g. "Rust:10,Go:8,Python:5". A string
  // because next-mdx-remote blocks JS expressions in MDX, so objects and arrays
  // can't be passed as props.
  data: string;
  // Appended to each value, e.g. "%". Pass "" for plain numbers.
  unit?: string;
  // Where the numbers come from, shown under the chart.
  source?: string;
  // One line on how to read the chart.
  note?: string;
}

function parseData(data: string): { label: string; value: number }[] {
  return data
    .split(",")
    .map((pair) => {
      const cut = pair.lastIndexOf(":");
      if (cut === -1) return null;
      const label = pair.slice(0, cut).trim();
      const value = Number(pair.slice(cut + 1));
      return label && Number.isFinite(value) && value >= 0 ? { label, value } : null;
    })
    .filter((row): row is { label: string; value: number } => row !== null);
}

// A horizontal bar chart for posts that quote survey or benchmark numbers. Bars start
// at zero and are scaled to the largest value, so lengths compare honestly. It is a
// server component with no script: the labels and values are real text (a list), and
// the bars are decoration, so it reads the same to screen readers and with JS off.
export function BarChart({ title, data, unit = "%", source, note }: BarChartProps) {
  const rows = parseData(data);
  if (rows.length === 0) return null;
  const max = Math.max(...rows.map((row) => row.value), 1);

  return (
    <figure className="mt-8 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <figcaption className="text-base font-semibold text-foreground">{title}</figcaption>
      <ol className="mt-5 flex list-none flex-col gap-3 p-0">
        {rows.map((row, index) => (
          <li key={row.label} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 sm:grid-cols-[8rem_1fr]">
            <span className={clsx("text-sm text-foreground sm:text-base", index === 0 && "font-semibold")}>
              {row.label}
            </span>
            <div className="flex items-center gap-3">
              <div className="h-7 min-w-0 flex-1 rounded-md bg-foreground/8" aria-hidden="true">
                <div
                  className={clsx("h-full rounded-md bg-accent", index !== 0 && "opacity-70")}
                  style={{ width: `${(row.value / max) * 100}%` }}
                />
              </div>
              <span className="w-12 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground sm:text-base">
                {row.value}
                {unit}
              </span>
            </div>
          </li>
        ))}
      </ol>
      {(note || source) && (
        <p className="mt-5 text-sm leading-relaxed text-muted">
          {note}
          {note && source ? " " : ""}
          {source && <span>Source: {source}.</span>}
        </p>
      )}
    </figure>
  );
}
