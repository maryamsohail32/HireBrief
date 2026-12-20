# HireBrief

**One sentence in. A hiring plan out.**

By [Maryam Sohail Ahmed](https://github.com/maryamsohail32) · MSA

Founders think in rough sentences. Recruiters need structure. HireBrief
turns one messy hiring sentence, like *"We need a senior AI engineer in
Karachi, hybrid, who can build LLM agents with Python and LangGraph"*,
into a complete, editable search and screening plan.

![HireBrief screenshot](docs/screenshot.png)

## What it does

| From one sentence, HireBrief builds | Details |
| --- | --- |
| **Structured role brief** | Role, seniority, location, work mode, timezone, experience signal and must-have skills, parsed from the sentence |
| **Completeness check** | Shows how many facts the sentence actually confirmed (for example `6/8`) and names what is still to confirm, instead of inventing it |
| **Editable plan** | Every field and skill can be edited in place; screening questions, search strings and the outreach note are editable too |
| **Screening questions** | Five questions tailored to the role, skills, location and work mode |
| **Search strings** | Three ready-to-paste candidate searches: LinkedIn Boolean, Google X-ray (`site:linkedin.com/in ...`) and GitHub |
| **Candidate scorecard** | Editable criteria and weights, one-click normalize to 100%, 1-5 ratings per criterion and a live weighted score out of 100 with a plain verdict (Strong yes, Borderline, Not yet) |
| **Outreach note** | A short, professional first message naming the role, mode, city and relevant skills |
| **Saved history** | Save plans in the browser, search them by role, city or skill, reopen and keep editing, delete or clear |
| **Export** | Copy as Markdown, or download Markdown, JSON, scorecard CSV, or print a clean plan |

Keyboard: `Cmd/Ctrl + Enter` regenerates the plan from anywhere on the page.

## Why rule-based, not an LLM

The parser is deliberately transparent. Every field in the output traces
back to a keyword in the founder's sentence, so a recruiter can check the
plan line by line. When the sentence does not say something, HireBrief
says **"To confirm"** and lists it under the completeness check rather
than guessing. No candidate data is collected and saved plans never
leave the browser (`localStorage` only).

## Tech stack

- **React 18** with small, single-purpose components
- **Vite 6** for dev server and production build
- **Vitest** + **Testing Library** for unit and component tests
- Plain CSS with a brown and beige design system, print stylesheet included
- **GitHub Actions** CI: install, test and build on every push and pull request

## Getting started

```bash
git clone https://github.com/maryamsohail32/HireBrief.git
cd HireBrief
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm test           # Vitest: 27 tests across parser, scorecard, exporters, storage and the app
npm run build      # production build into dist/
npm run preview    # preview the production build
```

Requires Node 18 or newer.

## Project structure

```
index.html                      Vite entry page
public/favicon.svg              App icon
src/
  main.jsx                      React entry point
  App.jsx                       App shell, state, history wiring, toast
  styles.css                    Brown/beige design system + print styles
  components/
    Header.jsx                  HireBrief wordmark, Maryam Sohail Ahmed · MSA
    BriefForm.jsx               One-sentence brief input + sample briefs
    PlanView.jsx                Editable plan: fields, skills, questions, outreach
    SearchStrings.jsx           LinkedIn / Google X-ray / GitHub tabs
    Scorecard.jsx               Editable weighted scorecard with candidate rating
    HistoryPanel.jsx            Saved plans: search, reopen, delete
    ExportBar.jsx               Save, copy, Markdown / JSON / CSV / print
  lib/
    hirebrief.js                Parser, completeness, questions, search strings,
                                scorecard maths (normalize, weighted score)
    exporters.js                Markdown, JSON and CSV export (pure functions)
    storage.js                  localStorage history (injectable, unit-tested)
    *.test.js                   Unit tests beside the code they cover
  data/samples.js               Sample founder briefs
  App.test.jsx                  End-to-end style component tests
docs/screenshot.png             README screenshot
.github/workflows/test.yml      CI: npm ci, npm test, npm run build
```

## How the parsing works

1. **Role** is matched against known role keywords (`ai engineer`,
   `frontend`, `data analyst`, `product manager`, and more), falling back
   to `Specialist` when nothing matches.
2. **Seniority, work mode and location** come from explicit words in the
   sentence (`senior`, `hybrid`, `Karachi`, ...). Pakistani cities map to
   `PKT (UTC+5)`; remote roles ask to confirm timezone overlap.
3. **Skills** are matched against a curated skill list, so only skills
   the founder actually named appear as must-haves.
4. Anything missing is surfaced by the completeness check and can be
   filled in through the editable fields, which is exactly the
   conversation a recruiter has with a founder anyway.

## Roadmap

- Optional LLM parser behind the same transparent output format, with
  every extracted field still traceable to the sentence
- Shareable plan links and export to Notion / Google Sheets
- Candidate pipeline: attach rated scorecards to named candidates per role
- Urdu and Roman Urdu brief input, for founders who brief the way they talk

## Repository topics

`hiring` · `recruiting` · `hr-tech` · `react` · `vite` · `boolean-search` ·
`candidate-scorecard` · `screening-questions` · `talent-acquisition`

## License

MIT. See [LICENSE](LICENSE).
