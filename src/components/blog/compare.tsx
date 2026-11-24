import { ArrowRight, ArrowUpDown } from "lucide-react";
import { FigureNote } from "@/components/blog/figure-note";

interface CompareProps {
  title: string;
  // Each side is "Heading|point;point;point". A string because next-mdx-remote blocks JS
  // expressions in MDX; keep ";" and "|" out of the text.
  left: string;
  right: string;
  // Optional mini diagram above a side's points: "A -> B|caption" draws two blocks far apart
  // with a long arrow between them, and "A / B|caption" stacks them touching. For simple
  // "what sits where" schematics; the caption says what the picture means.
  leftVisual?: string;
  rightVisual?: string;
  // A one-line takeaway under both sides.
  verdict?: string;
  note?: string;
  source?: string;
}

interface Side {
  heading: string;
  points: string[];
}

interface Visual {
  kind: "apart" | "stacked";
  a: string;
  b: string;
  caption: string;
}

function parseSide(raw: string): Side | null {
  const cut = raw.indexOf("|");
  if (cut === -1) return null;
  const heading = raw.slice(0, cut).trim();
  const points = raw
    .slice(cut + 1)
    .split(";")
    .map((point) => point.trim())
    .filter(Boolean);
  return heading && points.length > 0 ? { heading, points } : null;
}

function parseVisual(raw?: string): Visual | null {
  if (!raw) return null;
  const cut = raw.indexOf("|");
  const spec = (cut === -1 ? raw : raw.slice(0, cut)).trim();
  const caption = cut === -1 ? "" : raw.slice(cut + 1).trim();
  const apart = spec.split(" -> ");
  if (apart.length === 2) return { kind: "apart", a: apart[0].trim(), b: apart[1].trim(), caption };
  const stacked = spec.split(" / ");
  if (stacked.length === 2) return { kind: "stacked", a: stacked[0].trim(), b: stacked[1].trim(), caption };
  return null;
}

function VisualBlock({ visual }: { visual: Visual }) {
  const first = "border-accent/40 bg-accent/10";
  const second = "border-border bg-foreground/10";
  return (
    <div className="mt-3 rounded-lg border border-dashed border-border p-3" aria-hidden="true">
      {visual.kind === "apart" ? (
        <div className="flex items-center gap-2">
          <span className={`rounded-md border px-3 py-2 text-sm font-semibold text-foreground ${first}`}>{visual.a}</span>
          <span className="h-0 min-w-10 flex-1 border-t-2 border-dashed border-muted/60" />
          <ArrowRight className="-ml-2 size-4 shrink-0 text-muted" />
          <span className={`rounded-md border px-3 py-2 text-sm font-semibold text-foreground ${second}`}>{visual.b}</span>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="flex w-40 flex-col">
            <span className={`rounded-t-md border px-3 py-2 text-center text-sm font-semibold text-foreground ${first}`}>{visual.a}</span>
            <span className={`rounded-b-md border border-t-0 px-3 py-2 text-center text-sm font-semibold text-foreground ${second}`}>{visual.b}</span>
          </div>
          <ArrowUpDown className="size-5 shrink-0 text-muted" />
        </div>
      )}
      {visual.caption && <p className="mt-2 text-xs text-muted">{visual.caption}</p>}
    </div>
  );
}

// Two things side by side, for "permission vs consent", "before vs after" and similar. Each
// side is a heading and a few points, with an optional mini diagram. Server component, no
// script; on phones the sides stack. The diagrams are decoration, so say what they show in the
// points or caption too.
export function Compare({ title, left, right, leftVisual, rightVisual, verdict, note, source }: CompareProps) {
  const sides = [
    { side: parseSide(left), visual: parseVisual(leftVisual) },
    { side: parseSide(right), visual: parseVisual(rightVisual) },
  ];
  if (sides.some((entry) => entry.side === null)) return null;

  return (
    <figure className="mt-8 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <figcaption className="text-base font-semibold text-foreground">{title}</figcaption>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {sides.map(({ side, visual }) => (
          <div key={side!.heading} className="rounded-lg border border-border bg-background/60 p-4">
            <p className="text-base font-semibold text-foreground">{side!.heading}</p>
            {visual && <VisualBlock visual={visual} />}
            <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-base leading-snug text-foreground/90 marker:text-accent">
              {side!.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {verdict && (
        <p className="mt-4 rounded-lg border border-accent/30 bg-accent/10 p-3 text-base leading-snug font-medium text-foreground">{verdict}</p>
      )}
      <FigureNote note={note} source={source} />
    </figure>
  );
}
