import clsx from "clsx";
import { ArrowDown, ArrowRight, Undo2 } from "lucide-react";
import { FigureNote } from "@/components/blog/figure-note";

interface ProcessFlowProps {
  title: string;
  // "Name|What it does" steps separated by semicolons, in order, e.g.
  // "Carbon plans|Explores the code and builds a plan.;Hydrogen executes|Writes the edits and runs tests."
  // A string because next-mdx-remote blocks JS expressions in MDX; keep ";" and "|" out of the text.
  steps: string;
  // Optional return path shown under the steps, for work that can go back to an earlier step.
  loop?: string;
  note?: string;
  source?: string;
}

interface Step {
  name: string;
  text: string;
}

function parseSteps(steps: string): Step[] {
  return steps
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const cut = entry.indexOf("|");
      if (cut === -1) return null;
      const name = entry.slice(0, cut).trim();
      const text = entry.slice(cut + 1).trim();
      return name && text ? { name, text } : null;
    })
    .filter((step): step is Step => step !== null);
}

// A process with arrows between the steps (left to right for two or three steps on wider screens,
// otherwise top to bottom) and an
// optional "goes back" note. Server component, no script. It is an ordered list of steps, so
// it reads the same without the arrows. For yes/no branching use DecisionFlow instead.
export function ProcessFlow({ title, steps, loop, note, source }: ProcessFlowProps) {
  const parsed = parseSteps(steps);
  if (parsed.length === 0) return null;
  // Two or three steps sit side by side on wider screens. Four or more would make narrow, tall
  // cards, so they stay stacked top to bottom everywhere.
  const sideBySide = parsed.length <= 3;

  return (
    <figure className="mt-8 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <figcaption className="text-base font-semibold text-foreground">{title}</figcaption>
      <ol className={clsx("mt-5 flex list-none flex-col items-stretch p-0", sideBySide && "md:flex-row")}>
        {parsed.map((step, index) => (
          <li key={step.name} className="contents">
            <div className="flex-1 rounded-lg border border-border bg-background/60 p-3 sm:p-4">
              <p className="flex items-center gap-3">
                <span
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="text-base font-semibold text-foreground">{step.name}</span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{step.text}</p>
            </div>
            {index < parsed.length - 1 && (
              <span
                className={clsx("flex items-center justify-center py-2 text-muted", sideBySide && "md:px-2 md:py-0")}
                aria-hidden="true"
              >
                <ArrowDown className={clsx("size-5", sideBySide && "md:hidden")} />
                {sideBySide && <ArrowRight className="hidden size-5 md:block" />}
              </span>
            )}
          </li>
        ))}
      </ol>
      {loop && (
        <p className="mt-4 flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/10 p-3 text-sm leading-relaxed font-medium text-foreground sm:text-base">
          <Undo2 className="mt-0.5 size-4 shrink-0 text-accent sm:size-5" aria-hidden="true" />
          <span>{loop}</span>
        </p>
      )}
      <FigureNote note={note} source={source} />
    </figure>
  );
}
