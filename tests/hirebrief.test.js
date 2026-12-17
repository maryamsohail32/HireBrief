import { describe, expect, it } from 'vitest';
import { createPlan, parseBrief, planToMarkdown } from '../src/lib/hirebrief.js';
import { SAMPLE_BRIEFS } from '../src/data/samples.js';

const BRIEF = 'Hire a senior React developer in Karachi, hybrid, 3+ years with TypeScript, PKR 250,000-350,000 per month, urgent.';

describe('parseBrief', () => {
  it('parses role and level', () => {
    const p = parseBrief(BRIEF);
    expect(p.role).toBe('React Developer');
    expect(p.level).toBe('Senior');
  });
  it('parses location and mode', () => {
    const p = parseBrief(BRIEF);
    expect(p.location).toBe('Karachi');
    expect(p.mode).toBe('Hybrid');
  });
  it('parses skills, years and budget', () => {
    const p = parseBrief(BRIEF);
    expect(p.skills).toContain('React');
    expect(p.skills).toContain('TypeScript');
    expect(p.years).toBe('3+ years');
    expect(p.budget).toContain('250,000');
  });
  it('detects remote roles', () => {
    expect(parseBrief('Need a data analyst, remote, with SQL and Excel.').mode).toBe('Remote');
  });
  it('handles an empty brief', () => {
    const p = parseBrief('');
    expect(p.role).toBe('Team Member');
    expect(p.skills).toEqual([]);
  });
});

describe('createPlan', () => {
  it('builds a titled plan with questions and a scorecard', () => {
    const plan = createPlan(BRIEF);
    expect(plan.title).toBe('Senior React Developer');
    expect(plan.questions).toHaveLength(6);
    expect(plan.scorecard.reduce((sum, s) => sum + s.weight, 0)).toBe(100);
  });
  it('is deterministic for the same brief', () => {
    expect(createPlan(BRIEF).id).toBe(createPlan(BRIEF).id);
  });
  it('builds a Boolean search string with skills and city', () => {
    const plan = createPlan(BRIEF);
    expect(plan.searchString).toContain('"React"');
    expect(plan.searchString).toContain('"Karachi"');
  });
  it('includes outreach with a first-name placeholder', () => {
    expect(createPlan(BRIEF).outreach).toContain('{{firstName}}');
  });
});

describe('planToMarkdown and samples', () => {
  it('renders Markdown sections', () => {
    const md = planToMarkdown(createPlan(BRIEF));
    expect(md).toContain('# Hiring plan');
    expect(md).toContain('## Screening questions');
    expect(md).toContain('## Scorecard');
  });
  it('ships sample briefs that all produce plans', () => {
    expect(SAMPLE_BRIEFS.length).toBeGreaterThanOrEqual(3);
    for (const sample of SAMPLE_BRIEFS) {
      expect(createPlan(sample.brief).questions.length).toBeGreaterThan(0);
    }
  });
});
