import { ArrowDown } from "lucide-react";

interface DecisionFlowProps {
  title: string;
  // "Question|What it means if the answer is no" entries separated by semicolons, in the
  // order to ask them. Answering yes moves on to the next question. A string because
  // next-mdx-remote blocks JS expressions in MDX; keep ";" and "|" out of the text.
  steps: string;
  // What it means when every answer is yes.
  result: string;
  note?: string;
  source?: string;
}

interface Step {
  question: string;
  no: string;
}

function parseSteps(steps: string): Step[] {
  return steps
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const cut = entry.indexOf("|");
      if (cut === -1) return null;
      const question = entry.slice(0, cut).trim();
      const no = entry.slice(cut + 1).trim();
      return question && no ? { question, no } : null;
    })
    .filter((step): step is Step => step !== null);
}

// A top-to-bottom "does this apply to me?" chart: each box is a question, "No" ends the
// path with an explanation, "Yes" goes on to the next box. Server component, no script.
// It is an ordered list of questions with their answers written out, so it reads the same
// without the arrows.
export function DecisionFlow({ title, steps, result, note, source }: DecisionFlowProps) {
  const parsed = parseSteps(steps);
  if (parsed.length === 0 || !result) return null;

  return (
    <figure className="mt-8 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <figcaption className="text-base font-semibold text-foreground">{title}</figcaption>
      <ol className="mt-5 flex list-none flex-col p-0">
        {parsed.map((step, index) => (
          <li key={step.question}>
            <div className="rounded-lg border border-border bg-background/60 p-3 sm:p-4">
              <p className="flex gap-3">
                <span
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="text-base leading-snug font-medium text-foreground">{step.question}</span>
              </p>
              <p className="mt-2 pl-9 text-sm leading-relaxed text-muted">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">If no:</span> {step.no}
              </p>
            </div>
            <p className="flex items-center gap-1.5 py-2 pl-4 text-sm font-semibold text-muted">
              <ArrowDown className="size-4" aria-hidden="true" />
              If yes
              {index === parsed.length - 1 ? ":" : ", next question"}
            </p>
          </li>
        ))}
        <li>
          <div className="rounded-lg border border-accent/30 bg-accent/10 p-3 sm:p-4">
            <p className="text-base leading-snug font-semibold text-foreground">{result}</p>
          </div>
        </li>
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
