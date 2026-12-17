import { beforeEach, describe, expect, it } from 'vitest';
import { computeCompleteness, createPlan, normalizeScorecard, parseBrief, planToCsv, planToMarkdown, weightedScore } from '../src/lib/hirebrief.js';
import { clearHistory, loadHistory, removePlan, saveHistory, upsertPlan } from '../src/lib/storage.js';
import { formatDate, slugify } from '../src/lib/format.js';
import { SAMPLE_BRIEFS } from '../src/data/samples.js';

const BRIEF = 'Hire a senior React developer in Karachi, hybrid, UTC+5, 3+ years with TypeScript, PKR 250,000 per month, urgent.';

describe('parseBrief', () => {
  it('parses role and seniority', () => { const p = parseBrief(BRIEF); expect(p.role).toBe('React Developer'); expect(p.seniority).toBe('Senior'); });
  it('parses location and work mode', () => { const p = parseBrief(BRIEF); expect(p.location).toBe('Karachi'); expect(p.workMode).toBe('Hybrid'); });
  it('parses time zone', () => { expect(parseBrief(BRIEF).timezone).toBe('UTC+5'); });
  it('parses skills, years and budget', () => { const p = parseBrief(BRIEF); expect(p.skills).toContain('React'); expect(p.skills).toContain('TypeScript'); expect(p.years).toBe(3); expect(p.budget).toContain('250,000'); });
  it('detects remote roles', () => { expect(parseBrief('Need a data analyst, remote, with SQL and Excel.').workMode).toBe('Remote'); });
  it('handles an empty brief', () => { const p = parseBrief(''); expect(p.role).toBe(''); expect(p.skills).toEqual([]); });
  it('detects an urgent timeline', () => { expect(parseBrief(BRIEF).timeline).toMatch(/Urgent/); });
});

describe('createPlan', () => {
  it('builds a titled plan', () => { expect(createPlan(BRIEF).title).toBe('Senior React Developer'); });
  it('includes must-haves and nice-to-haves', () => { const plan = createPlan(BRIEF); expect(plan.mustHaves.join(' ')).toMatch(/TypeScript/); expect(plan.niceToHaves.length).toBeGreaterThan(0); });
  it('generates five screening questions with look-for notes', () => { const plan = createPlan(BRIEF); expect(plan.questions).toHaveLength(5); expect(plan.questions[0].lookFor).toBeTruthy(); });
  it('generates LinkedIn, Google and GitHub search strings', () => { const plan = createPlan(BRIEF); expect(plan.searchStrings.linkedin).toContain('React'); expect(plan.searchStrings.google).toContain('site:linkedin.com/in'); expect(plan.searchStrings.github).toContain('location:Karachi'); });
  it('scorecard weights sum to 100', () => { expect(createPlan(BRIEF).scorecard.reduce((s, r) => s + r.weight, 0)).toBe(100); });
  it('is deterministic for the same brief', () => { expect(createPlan(BRIEF).id).toBe(createPlan(BRIEF).id); });
  it('outreach keeps a first-name placeholder', () => { expect(createPlan(BRIEF).outreach).toContain('{{firstName}}'); });
  it('reports a complete brief as 8 of 8', () => { expect(createPlan(BRIEF).completeness).toEqual({ confirmed: 8, total: 8, missing: [] }); });
  it('flags missing fields and risks', () => { const plan = createPlan('Hire a designer.'); expect(plan.completeness.missing).toContain('Budget'); expect(plan.risks.join(' ')).toMatch(/Budget/); expect(computeCompleteness(plan).total).toBe(8); });
});

describe('exports and scoring', () => {
  it('markdown includes every section', () => { const md = planToMarkdown(createPlan(BRIEF)); expect(md).toContain('## Screening questions'); expect(md).toContain('## Candidate scorecard'); expect(md).toContain('## Outreach note'); });
  it('csv includes role and scorecard rows', () => { const csv = planToCsv(createPlan(BRIEF)); expect(csv).toContain('React Developer'); expect(csv).toContain('criterion'); });
  it('normalizeScorecard rescales weights to 100', () => { const rows = normalizeScorecard([{ criterion: 'A', weight: 1 }, { criterion: 'B', weight: 1 }]); expect(rows.reduce((s, r) => s + r.weight, 0)).toBe(100); });
  it('weightedScore averages ratings by weight', () => { expect(weightedScore([{ weight: 50, rating: 4 }, { weight: 50, rating: 2 }])).toBe(3); });
  it('every sample brief produces a plan', () => { for (const s of SAMPLE_BRIEFS) { const plan = createPlan(s.brief); expect(plan.title).toBeTruthy(); expect(plan.questions).toHaveLength(5); } });
});

describe('storage and format', () => {
  beforeEach(() => localStorage.clear());
  it('saves and loads history', () => { const plan = createPlan(BRIEF); saveHistory([plan]); expect(loadHistory()[0].id).toBe(plan.id); });
  it('upserts, removes and clears plans', () => { const plan = createPlan(BRIEF); expect(upsertPlan([], plan)).toHaveLength(1); expect(upsertPlan([plan], plan)).toHaveLength(1); expect(removePlan([plan], plan.id)).toEqual([]); expect(clearHistory()).toEqual([]); expect(loadHistory()).toEqual([]); });
  it('slugifies titles and formats dates', () => { expect(slugify('Senior React Developer!')).toBe('senior-react-developer'); expect(formatDate('2026-12-17T10:00:00Z').length).toBeGreaterThan(0); });
});
