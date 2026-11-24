import clsx from "clsx";

interface TimelineProps {
  title: string;
  // "When|What happened" entries separated by semicolons, in order. Start an entry with
  // "*" to emphasise it (a filled dot), e.g. "*Nov 12, 11:20 AM ET|Impact begins". A string
  // because next-mdx-remote blocks JS expressions in MDX; keep ";" and "|" out of the text.
  items: string;
  // One line on how to read it, shown under the timeline.
  note?: string;
  source?: string;
}

interface TimelineEvent {
  when: string;
  text: string;
  strong: boolean;
}

function parseItems(items: string): TimelineEvent[] {
  return items
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const strong = entry.startsWith("*");
      const body = strong ? entry.slice(1) : entry;
      const cut = body.indexOf("|");
      if (cut === -1) return null;
      const when = body.slice(0, cut).trim();
      const text = body.slice(cut + 1).trim();
      return when && text ? { when, text, strong } : null;
    })
    .filter((event): event is TimelineEvent => event !== null);
}

// A vertical timeline for posts that walk through an incident or a legal process. Server
// component, no script: each entry is a list item whose text reads "when, then what", so it
// makes sense to screen readers and with JS off. The rail and dots are decoration.
export function Timeline({ title, items, note, source }: TimelineProps) {
  const events = parseItems(items);
  if (events.length === 0) return null;

  return (
    <figure className="mt-8 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <figcaption className="text-base font-semibold text-foreground">{title}</figcaption>
      <ol className="mt-5 list-none p-0">
        {events.map((event, index) => {
          const last = index === events.length - 1;
          return (
            <li key={`${event.when}-${index}`} className={clsx("relative grid grid-cols-[1.25rem_1fr] gap-x-3", !last && "pb-5")}>
              {!last && <span className="absolute top-5 -bottom-1 left-2.5 w-px bg-border" aria-hidden="true" />}
              <span
                className={clsx(
                  "relative mt-1.5 size-3 justify-self-center rounded-full",
                  event.strong ? "bg-accent ring-4 ring-accent/20" : "border-2 border-accent bg-surface",
                )}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className={clsx("text-sm font-semibold", event.strong ? "text-accent" : "text-muted")}>{event.when}</p>
                <p className={clsx("mt-0.5 text-base leading-relaxed", event.strong ? "font-medium text-foreground" : "text-foreground/90")}>
                  {event.text}
                </p>
              </div>
            </li>
          );
        })}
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
