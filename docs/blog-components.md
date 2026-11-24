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
