import clsx from "clsx";
import { FigureNote } from "@/components/blog/figure-note";

interface GroupedBarsProps {
  title: string;
  // Group entries separated by semicolons, each "Label:value,value,..." with one value per series,
  // e.g. "vs GPT-6.1 Sol:98,40;vs Claude Opus 5.5:96,5". A string because next-mdx-remote blocks JS
  // expressions in MDX; keep ";" out of the labels.
  groups: string;
  // Series names, comma separated and in the same order as the values, e.g. "Performance,Cost".
  series: string;
  // Appended to each value; defaults to "%".
  unit?: string;
  // The value that fills a whole bar, as a string. Use "100" when values are percentages of a
  // reference; defaults to the largest value.
  max?: string;
  note?: string;
  source?: string;
}

interface Group {
  label: string;
  values: number[];
}

// One colour per series. The series name is also written beside each bar, so colour is not the
// only way to tell them apart.
const SERIES_COLOURS = ["bg-accent", "bg-amber-500", "bg-emerald-500", "bg-violet-500"];

function parseGroups(groups: string): Group[] {
  return groups
    .split(";")
    .map((entry) => {
      const cut = entry.lastIndexOf(":");
      if (cut === -1) return null;
      const label = entry.slice(0, cut).trim();
      const values = entry
        .slice(cut + 1)
        .split(",")
        .map((raw) => Number(raw))
        .filter((value) => Number.isFinite(value) && value >= 0);
      return label && values.length > 0 ? { label, values } : null;
    })
    .filter((group): group is Group => group !== null);
}

// Several bars per group, for "this versus that" numbers like performance against cost. Bars
// start at zero and share one scale. Server component, no script; labels and values are real
// text in lists, the bars are decoration.
export function GroupedBars({ title, groups, series, unit = "%", max, note, source }: GroupedBarsProps) {
  const parsed = parseGroups(groups);
  const names = series.split(",").map((name) => name.trim()).filter(Boolean);
  if (parsed.length === 0 || names.length === 0) return null;
  const requestedMax = Number(max);
  const scale = Number.isFinite(requestedMax) && requestedMax > 0 ? requestedMax : Math.max(...parsed.flatMap((group) => group.values), 1);

  return (
    <figure className="mt-8 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <figcaption className="text-base font-semibold text-foreground">{title}</figcaption>
      <div className="mt-5 flex flex-col gap-6">
        {parsed.map((group) => (
          <div key={group.label}>
            <p className="text-base font-semibold text-foreground">{group.label}</p>
            <ul className="mt-2 flex list-none flex-col gap-2 p-0">
              {names.map((name, index) => {
                const value = group.values[index];
                if (value === undefined) return null;
                return (
                  <li key={name} className="grid grid-cols-[6rem_1fr] items-center gap-3 sm:grid-cols-[7rem_1fr]">
                    <span className="text-sm text-muted">{name}</span>
                    <div className="flex items-center gap-3">
                      <div className="h-6 min-w-0 flex-1 rounded-md bg-foreground/8" aria-hidden="true">
                        <div
                          className={clsx("h-full rounded-md", SERIES_COLOURS[index % SERIES_COLOURS.length])}
                          style={{ width: `${Math.min((value / scale) * 100, 100)}%` }}
                        />
                      </div>
                      <span className="w-14 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground sm:text-base">
                        {value}
                        {unit}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <FigureNote note={note} source={source} />
    </figure>
  );
}
