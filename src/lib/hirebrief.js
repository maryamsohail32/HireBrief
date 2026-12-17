// Rule-based hiring-brief parser. No network, no AI model:
// the same brief always produces the same plan.

const SKILLS = [
  'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Django',
  'FastAPI', 'Laravel', 'PHP', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB',
  'AWS', 'Azure', 'Docker', 'Kubernetes', 'Excel', 'Power BI', 'Tableau',
  'Figma', 'SEO', 'Salesforce', 'HubSpot', 'Machine Learning', 'Data Analysis', 'LangGraph', 'LLM Agents', 'LLMs', 'RAG', 'Prompt Engineering',
];

const ROLES = [
  'Frontend Developer', 'Backend Developer', 'Full-Stack Developer',
  'React Developer', 'Software Engineer', 'Data Analyst', 'Data Scientist',
  'Product Manager', 'UI/UX Designer', 'QA Engineer', 'DevOps Engineer',
  'Sales Representative', 'Marketing Manager', 'Customer Support Specialist',
  'Accountant', 'HR Manager', 'Operations Manager', 'Content Writer', 'AI Engineer', 'Machine Learning Engineer',
];

const CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
  'Peshawar', 'Quetta', 'Dubai', 'London', 'New York', 'Toronto', 'Berlin',
];

const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());

function hash(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function parseBrief(brief = '') {
  const text = String(brief).trim();
  const lower = text.toLowerCase();
  const role = ROLES.find((r) => lower.includes(r.toLowerCase())) || '';
  const seniority = /\bsenior\b|\bsr\.?\b/.test(lower)
    ? 'Senior'
    : /\bjunior\b|\bjr\.?\b|entry[- ]level/.test(lower)
      ? 'Junior'
      : /\blead\b|principal|staff/.test(lower)
        ? 'Lead'
        : /mid[- ]level/.test(lower)
          ? 'Mid-level'
          : '';
  const location = CITIES.find((c) => lower.includes(c.toLowerCase())) || '';
  const workMode = /hybrid/.test(lower)
    ? 'Hybrid'
    : /remote/.test(lower)
      ? 'Remote'
      : /on[- ]?site|in[- ]office/.test(lower)
        ? 'On-site'
        : '';
  const tzMatch = text.match(/\b(UTC|GMT)\s*[+-]?\d{1,2}(?::\d{2})?\b/i);
  const pkCities = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta'];  const timezone = tzMatch ? tzMatch[0].toUpperCase().replace(/\s+/g, '') : pkCities.includes(location) ? 'PKT (UTC+5)' : '';
  const budgetMatch = text.match(/(?:PKR|Rs\.?|\$|USD|GBP|£|EUR|€)\s?[\d,]+(?:\.\d+)?\s?(?:k|lakh|lac|million)?/i);
  const budget = budgetMatch ? budgetMatch[0].trim() : '';
  const yearsMatch = lower.match(/(\d+)\s*\+?\s*(?:years?|yrs?)/);
  const years = yearsMatch ? Number(yearsMatch[1]) : null;
  const skills = SKILLS.filter((s) => lower.includes(s.toLowerCase()));
  const timeline = /urgent|asap|immediately/.test(lower)
    ? 'Urgent — start screening this week'
    : /next month/.test(lower)
      ? 'Start next month'
      : /next quarter/.test(lower)
        ? 'Start next quarter'
        : '';
  return { role, seniority, level: seniority, location, workMode, mode: workMode, timezone, budget, years, skills, timeline };
}

export function computeCompleteness(plan) {
  const fields = [
    ['Role', plan.role],
    ['Seniority', plan.seniority],
    ['Location', plan.location],
    ['Work mode', plan.workMode],
    ['Time zone', plan.timezone],
    ['Budget', plan.budget],
    ['Timeline', plan.timeline],
    ['Skills', plan.skills && plan.skills.length ? plan.skills.join(', ') : ''],
  ];
  const missing = fields.filter(([, v]) => !v).map(([k]) => k);
  return { confirmed: fields.length - missing.length, total: fields.length, missing };
}

function buildSearchStrings(parsed) {
  const role = parsed.role || 'Candidate';
  const skillTerms = parsed.skills.length ? parsed.skills : [role];
  const quoted = skillTerms.map((s) => `"${s}"`).join(' OR ');
  const place = parsed.location ? ` "${parsed.location}"` : '';
  return {
    linkedin: `("${role}") AND (${quoted})${place}`,
    google: `site:linkedin.com/in "${role}" (${skillTerms.join(' OR ')})${place}`,
    github: `${skillTerms.join(' ')}${parsed.location ? ` location:${parsed.location}` : ''}`,
  };
}

export function normalizeScorecard(scorecard) {
  const total = scorecard.reduce((sum, row) => sum + (Number(row.weight) || 0), 0);
  if (!total) return scorecard.map((row) => ({ ...row, weight: 0 }));
  let assigned = 0;
  return scorecard.map((row, i) => {
    const weight = i === scorecard.length - 1
      ? 100 - assigned
      : Math.round(((Number(row.weight) || 0) / total) * 100);
    assigned += weight;
    return { ...row, weight };
  });
}

export function weightedScore(scorecard) {
  const total = scorecard.reduce((sum, row) => sum + (Number(row.weight) || 0), 0);
  if (!total) return 0;
  const score = scorecard.reduce(
    (sum, row) => sum + (Number(row.weight) || 0) * (Number(row.rating) || 0),
    0,
  );
  return Math.round((score / total) * 10) / 10;
}

export function createPlan(brief = '') {
  const text = String(brief).trim();
  const parsed = parseBrief(text);
  const role = parsed.role || 'Specialist';
  const title = [parsed.seniority, role].filter(Boolean).join(' ');
  const skills = parsed.skills;
  const mustHaves = [
    ...(parsed.years ? [`${parsed.years}+ years of relevant experience`] : []),
    ...skills.map((s) => `Hands-on ${s}`),
    ...(parsed.location ? [`Based in or able to work with ${parsed.location}`] : []),
    ...(parsed.workMode ? [`Comfortable with ${parsed.workMode.toLowerCase()} work`] : []),
  ];
  if (!mustHaves.length) mustHaves.push('Relevant experience for the role');
  const niceToHaves = ['Clear written communication', 'Startup or small-team experience', 'Portfolio or work samples'];
  const mainSkill = skills[0] || 'your core tools';
  const questions = [
    { question: `Walk me through a recent ${role} project you owned end to end.`, lookFor: 'Ownership, scope, and measurable outcomes' },
    { question: `How have you used ${mainSkill} in production or client work?`, lookFor: 'Depth beyond tutorials; real trade-offs' },
    { question: 'Tell me about a hard problem you solved with limited time or budget.', lookFor: 'Prioritization and calm problem-solving' },
    { question: 'How do you communicate progress, blockers, and delays?', lookFor: 'Proactive, written updates' },
    { question: parsed.location ? `Are you able to work ${parsed.workMode ? parsed.workMode.toLowerCase() : 'with us'} from ${parsed.location}?` : 'What work setup and hours suit you best?', lookFor: 'Logistics match the brief' },
  ];
  const searchStrings = buildSearchStrings(parsed);
  const scorecard = [
    { criterion: 'Role experience', weight: 30, rating: 0, notes: '' },
    { criterion: 'Core skills', weight: 30, rating: 0, notes: '' },
    { criterion: 'Communication', weight: 15, rating: 0, notes: '' },
    { criterion: 'Problem-solving', weight: 15, rating: 0, notes: '' },
    { criterion: 'Logistics fit', weight: 10, rating: 0, notes: '' },
  ];
  const plan = {
    id: `plan-${hash(text.toLowerCase())}`,
    brief: text,
    createdAt: new Date().toISOString(),
    title,
    summary: `Hiring plan for a ${title}${parsed.location ? ` in ${parsed.location}` : ''}${parsed.workMode ? ` (${parsed.workMode})` : ''}${skills.length ? ` with ${skills.join(', ')}` : ''}.`,
    role,
    seniority: parsed.seniority,
    location: parsed.location,
    workMode: parsed.workMode,
    timezone: parsed.timezone,
    budget: parsed.budget,
    timeline: parsed.timeline,
    years: parsed.years,
    skills,
    mustHaves,
    niceToHaves,
    questions,
    searchStrings,
    searchString: searchStrings.linkedin,
    scorecard,
    outreach: `Hi {{firstName}}, I am hiring a ${title}${parsed.location ? ` in ${parsed.location}` : ''}${skills.length ? ` (${skills.join(', ')})` : ''}. Your background looks like a strong match. Open to a short call this week?`,
    risks: [
      ...(!parsed.budget ? ['Budget not stated — confirm the range before outreach.'] : []),
      ...(!parsed.timeline ? ['Timeline not stated — agree a target start date.'] : []),      ...(parsed.workMode === 'Remote' && !parsed.timezone ? ['Remote role — confirm the required time-zone overlap.'] : []),
      ...(!skills.length ? ['No named skills — add must-have tools to sharpen screening.'] : []),
    ],
    parsed,
  };
  plan.completeness = computeCompleteness(plan);
  return plan;
}

export function planToMarkdown(plan) {
  const lines = [
    `# ${plan.title}`,
    '',
    plan.summary,
    '',
    '## Role details',
    `- Role: ${plan.role || '—'}`,
    `- Seniority: ${plan.seniority || '—'}`,
    `- Location: ${plan.location || '—'}`,
    `- Work mode: ${plan.workMode || '—'}`,
    `- Time zone: ${plan.timezone || '—'}`,
    `- Budget: ${plan.budget || '—'}`,
    `- Timeline: ${plan.timeline || '—'}`,
    `- Skills: ${(plan.skills || []).join(', ') || '—'}`,
    '',
    '## Must-haves',
    ...(plan.mustHaves || []).map((m) => `- ${m}`),
    '',
    '## Nice-to-haves',
    ...(plan.niceToHaves || []).map((m) => `- ${m}`),
    '',
    '## Screening questions',
    ...(plan.questions || []).map((q, i) => `${i + 1}. ${q.question || q}${q.lookFor ? ` (Look for: ${q.lookFor})` : ''}`),
    '',
    '## Search strings',
    `- LinkedIn: ${plan.searchStrings?.linkedin || plan.searchString || ''}`,
    `- Google X-ray: ${plan.searchStrings?.google || ''}`,
    `- GitHub: ${plan.searchStrings?.github || ''}`,
    '',
    '## Candidate scorecard',
    '| Criterion | Weight | Rating (0-5) | Notes |',
    '| --- | ---: | ---: | --- |',
    ...(plan.scorecard || []).map((r) => `| ${r.criterion} | ${r.weight}% | ${r.rating || 0} | ${r.notes || ''} |`),
    '',
    `Weighted score: ${weightedScore(plan.scorecard || [])} / 5`,
    '',
    '## Outreach note',
    plan.outreach || '',
  ];
  if (plan.risks && plan.risks.length) lines.push('', '## Risks / confirm next', ...plan.risks.map((r) => `- ${r}`));
  return lines.join('\n');
}

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export function planToCsv(plan) {
  const rows = [
    ['field', 'value'],
    ['title', plan.title],
    ['role', plan.role],
    ['seniority', plan.seniority],
    ['location', plan.location],
    ['workMode', plan.workMode],
    ['timezone', plan.timezone],
    ['budget', plan.budget],
    ['timeline', plan.timeline],
    ['skills', (plan.skills || []).join('; ')],
    ['mustHaves', (plan.mustHaves || []).join('; ')],
    ['niceToHaves', (plan.niceToHaves || []).join('; ')],
    ['searchLinkedIn', plan.searchStrings?.linkedin || ''],
    ['searchGoogle', plan.searchStrings?.google || ''],
    ['searchGitHub', plan.searchStrings?.github || ''],
    ['outreach', plan.outreach],
    [],
    ['criterion', 'weight', 'rating', 'notes'],
    ...(plan.scorecard || []).map((r) => [r.criterion, r.weight, r.rating || 0, r.notes || '']),
  ];
  return rows.map((row) => row.map(csvCell).join(',')).join('\n');
}

export { titleCase };
