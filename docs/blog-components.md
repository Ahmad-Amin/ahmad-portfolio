# Graphics for blog posts

Drop these straight into any `.mdx` post in `content/blog`. They are registered in
`src/components/mdx-components.tsx`, so there is nothing to import. All are server
components (no client JavaScript), use the site's colour tokens (so dark and light work),
and keep their content as real text, so screen readers, search engines and no-JS browsers
read them normally.

**One rule for all of them:** data is passed as a *string*, because `next-mdx-remote`
blocks JavaScript expressions in MDX (no arrays or objects as props). Keep the separator
characters shown below out of your text. Every component also takes an optional `note`
(how to read it) and `source` (shown as "Source: ...") line.

Only chart numbers you have verified, and label estimates and illustrations as such.

## BarChart

Horizontal bars for comparing a few numbers. Bars start at zero and are scaled to the
largest value, so lengths compare honestly. The first row is highlighted, so put the
leading or "your" value first.

```mdx
<BarChart
  title="Languages developers plan to adopt in the next six months"
  data="Rust:10,Go:8,Python:5"
  unit="%"
  note="Share of respondents who intend to adopt the language, not current usage."
  source="JetBrains State of Developer Ecosystem 2026"
/>
```

- `data`: `Label:value` pairs separated by commas. Values can be decimals.
- `unit`: appended to each value; defaults to `%`. Use `unit=""` for plain numbers or put
  the unit in the label (for example `unit=" ms"`).
- Good for: 3 to 7 rows. For more, use a table.

## Timeline

A vertical timeline for incidents, legal processes and release histories.

```mdx
<Timeline
  title="How the outage unfolded"
  items="July 2026|A fix is rolled out.;Nov 11|Capacity drops.;*Nov 12, 11:20 AM ET|Customer impact begins.;*Nov 13, 11:10 AM ET|Customer impact ends."
  source="Microsoft's preliminary report, as reported by The Register"
/>
```

- `items`: `When|What happened` entries separated by semicolons, in order.
- Start an entry with `*` to emphasise it (filled dot, accent colour). Use it for the
  start and end, or the key moment, not for everything.
- Keep `;` and `|` out of the text itself.

## DecisionFlow

A top-to-bottom "does this apply to me?" chart. Each box is a question: answering "no"
ends the path with an explanation, "yes" goes on to the next box, and `result` is what it
means when every answer is yes.

```mdx
<DecisionFlow
  title="Is this system exposed?"
  steps="Do you run version X or later?|Not affected.;Is it unpatched?|Already patched.;Can untrusted input reach it?|Lower risk. Patch anyway."
  result="Exposed. Patch now."
  source="CISA and CERT-EU"
/>
```

- `steps`: `Question|What it means if the answer is no`, separated by semicolons, in the
  order to ask them. 3 to 5 steps reads best.
- `result`: the outcome when everything is "yes".
- Good for: vulnerability checks, "should I upgrade?" guides, migration prerequisites.

## GroupedBars

Several bars per group, for "this versus that" numbers such as performance against cost. All
bars share one scale and start at zero. The series name is written beside each bar, so colour
is not the only way to tell them apart.

```mdx
<GroupedBars
  title="MAI Code 2 compared with each reference model"
  groups="vs GPT-6.1 Sol:98,40;vs Claude Opus 5.5:96,5"
  series="Performance,Cost"
  max="100"
  note="The reference model is 100% on both."
  source="Microsoft's own evaluations"
/>
```

- `groups`: `Label:value,value` entries separated by semicolons, with one value per series.
- `series`: names in the same order as the values, comma separated (up to 4 colours).
- `max`: the value that fills a whole bar, as a string. Use `"100"` for percentages of a
  reference; it defaults to the largest value.

## Stats

A row of big-number cards for headline figures, or a worked calculation when the values carry
operators.

```mdx
<Stats
  items="28,945|developers surveyed;198|countries;59%|learn new technologies faster"
  source="JetBrains State of Developer Ecosystem 2026"
/>

<Stats
  title="How usage turns into a bill"
  items="10,000|daily users;× 20|requests per user per day;× $0.003|cost per request;= $600|per day;≈ $18,000|per month"
  columns="5"
  note="Illustrative only."
/>
```

- `items`: `Value|Label` entries separated by semicolons.
- `columns`: cards per row on wider screens, 2 to 5, as a string. It defaults to the number
  of cards (maximum 4). Phones always show two per row. `title` is optional.

## ProcessFlow

Steps with arrows between them and an optional "goes back" note. Two or three steps run left to
right on wider screens; four or more stack top to bottom everywhere, so the cards stay readable. For yes/no branching, use DecisionFlow instead.

```mdx
<ProcessFlow
  title="How Orchestrator splits a task between two models"
  steps="Carbon plans|Explores the code and builds a plan.;Hydrogen executes|Writes the edits and runs tests."
  loop="If Hydrogen hits friction, it hands the problem back to Carbon."
  source="Google Antigravity"
/>
```

- `steps`: `Name|What it does`, separated by semicolons, in order. Keep it to 5 steps or fewer.
- `loop`: optional return path, shown under the steps.

## Compare

Two things side by side (stacked on phones) with an optional mini diagram and a takeaway.

```mdx
<Compare
  title="Permission is not the same as consent"
  left="What the permission covers|Point one.;Point two."
  right="What the user agreed to|Point one.;Point two."
  verdict="The regulator fined the gap between the two."
  source="The regulator's decision"
/>

<Compare
  title="The memory wall, simplified"
  left="Memory beside the processor|Data travels further."
  right="DRAM stacked on top of the chip|Data travels a shorter distance."
  leftVisual="Memory -> Chip|Longer path for the data"
  rightVisual="Memory / Chip|Shorter path for the data"
  note="A simplified schematic, not to scale."
/>
```

- `left` / `right`: `Heading|point;point;point`.
- `leftVisual` / `rightVisual` (optional): `A -> B|caption` draws two blocks far apart with a
  long arrow, `A / B|caption` stacks them touching. They are decoration, so say what they
  show in the caption or points.
- `verdict` (optional): a one-line takeaway under both sides.

## Also available

- `<ScreenshotRow>` for portrait phone screenshots side by side (see `mdx-components.tsx`).
- `<QueryJourney />`, a click-through animation of a SQL query (PostgreSQL series). New
  animations follow the same pattern, a small wrapper around `StepAnimation`.

## Adding another component

1. Create it in `src/components/blog/`. Make it a server component unless it truly needs
   interactivity, take string props, and use the site tokens (`border-border`,
   `bg-surface`, `text-foreground`, `text-muted`, `bg-accent`) rather than fixed colours.
2. Register it in `src/components/mdx-components.tsx`.
3. Add it to this file.
4. Check it in dark mode, light mode and at phone width (about 390px) before publishing.
