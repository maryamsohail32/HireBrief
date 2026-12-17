# HireBrief

**One sentence in. A hiring plan out.**

By [Maryam Sohail Ahmed](https://github.com/maryamsohail32) · MSA.

Founders think in rough sentences. Recruiters need structure. HireBrief turns
one messy hiring sentence into a proper search and screening plan:

- Role, seniority, location, work mode and timezone
- Must-have skills, pulled straight from the sentence
- Five screening questions tailored to the role
- A LinkedIn / Google search string
- A candidate scorecard (weights add up to 100)
- A ready-to-send outreach note
- Copy the plan, or download it as Markdown

## Try it

No build step, no dependencies. Either open `index.html` in a browser, or:

```bash
npm start          # serves on http://localhost:8000
```

Try the sample briefs (AI Engineer, Frontend Developer, Data Analyst,
Product Manager) or paste your own sentence and press **Make my hiring plan**.

## How it works

Transparent rule-based parsing in [`src/hirebrief.js`](src/hirebrief.js):
every field in the output traces back to a keyword in the sentence, so the
result can be checked line by line. When the sentence does not say something
(location, work mode), HireBrief says **"To confirm"** instead of inventing it.

## Honest scope

This is a proof of concept, built to get feedback on the idea:

- It does **not** collect candidate data. Nothing leaves the browser.
- It does **not** claim AI accuracy. The parser is rules, on purpose.
- A next version could add an LLM parser, editable scorecards, a candidate
  pipeline, and export to Notion or Google Sheets.

## Tests

```bash
npm test           # node --test, no dependencies to install
```

Tests cover the sample briefs, the honest fallbacks for unknown input,
the generated questions / search string / outreach note, the Markdown
export, and that the scorecard weights sum to 100. CI runs them on every
push via GitHub Actions.

## Project structure

```
index.html                  Page markup and styles
src/hirebrief.js            Parser, plan generators, browser wiring
tests/hirebrief.test.js     Node test suite
.github/workflows/test.yml  CI
```

## License

MIT. See [LICENSE](LICENSE).
