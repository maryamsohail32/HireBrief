// Rule-based hiring-brief parser. No network, no AI model:
// the same brief always produces the same plan.

const SKILLS = [
  'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Django',
  'FastAPI', 'Laravel', 'PHP', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB',
  'AWS', 'Azure', 'Docker', 'Kubernetes', 'Excel', 'Power BI', 'Tableau',
  'Figma', 'SEO', 'Salesforce', 'HubSpot', 'Machine Learning', 'Data Analysis',
];

const ROLES = [
  'Frontend Developer', 'Backend Developer', 'Full-Stack Developer',
  'React Developer', 'Software Engineer', 'Data Analyst', 'Data Scientist',
  'Product Manager', 'UI/UX Designer', 'QA Engineer', 'DevOps Engineer',
  'Sales Representative', 'Marketing Manager', 'Customer Support Specialist',
  'Accountant', 'HR Manager', 'Operations Manager', 'Content Writer',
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
  const role =
    ROLES.find((r) => lower.includes(r.toLowerCase())) ||
    (lower.match(/(?:hire|hiring|need|looking for)\s+(?:a|an)?\s*([a-z][a-z /-]{2,40}?)(?:\s+in\s|\s+for\s|,|\.|$)/)?.[1]
      ? titleCase(lower.match(/(?:hire|hiring|need|looking for)\s+(?:a|an)?\s*([a-z][a-z /-]{2,40}?)(?:\s+in\s|\s+for\s|,|\.|$)/)[1].trim())
      : 'Team Member');
  const level = /senior|lead|principal/.test(lower)
    ? 'Senior'
    : /junior|entry|intern|fresher/.test(lower)
      ? 'Junior'
      : /mid/.test(lower)
        ? 'Mid-level'
        : 'Mid-level';
  const location = CITIES.find((c) => lower.includes(c.toLowerCase())) || 'Not specified';
  const mode = /remote/.test(lower)
    ? 'Remote'
    : /hybrid/.test(lower)
      ? 'Hybrid'
      : /on-?site|in-office/.test(lower)
        ? 'On-site'
        : location === 'Not specified' ? 'Flexible' : 'On-site';
  const budget =
    text.match(/(?:PKR|Rs\.?|USD|\$)\s?[\d,]+(?:\s?[-–]\s?(?:PKR|Rs\.?|USD|\$)?\s?[\d,]+)?(?:\s?\/\s?month|\s?per month|\s?monthly)?/i)?.[0] ||
    'Not specified';
  const years = lower.match(/(\d+)\+?\s*(?:years|yrs)/)?.[1];
  const skills = SKILLS.filter((s) => lower.includes(s.toLowerCase()));
  const timeline = /urgent|asap|immediately/.test(lower)
    ? 'Urgent — start screening this week'
    : lower.match(/within\s+\d+\s+(?:days|weeks|months)/)?.[0] || 'Standard (2–4 weeks)';
  return { role, level, location, mode, budget, years: years ? `${years}+ years` : 'Not specified', skills, timeline };
}

function questionsFor(parsed) {
  const skill = parsed.skills[0] || 'your core tools';
  return [
    `Tell me about the most relevant ${parsed.role} work you have done recently. What was your exact contribution?`,
    `How have you used ${skill} in production, and what trade-offs did you make?`,
    'Describe a difficult problem you solved end to end. How did you verify the fix?',
    `This role is ${parsed.mode.toLowerCase()}${parsed.location !== 'Not specified' ? ` (${parsed.location})` : ''}. Does that setup work for you long term?`,
    'What salary range are you targeting, and what is your notice period?',
    'What would you want to learn or own in your first 90 days here?',
  ];
}

export function createPlan(brief = '') {
  const clean = String(brief).trim();
  const parsed = parseBrief(clean);
  const title = `${parsed.level} ${parsed.role}`;
  const skills = parsed.skills.length ? parsed.skills : ['Communication', 'Problem solving'];
  const searchString =
    `"${parsed.role}" AND (${skills.map((s) => `"${s}"`).join(' OR ')})` +
    (parsed.location !== 'Not specified' ? ` AND "${parsed.location}"` : '');
  const scorecard = [
    { criterion: 'Role skills', weight: 35, lookFor: `Hands-on evidence with ${skills.slice(0, 3).join(', ')}` },
    { criterion: 'Experience depth', weight: 25, lookFor: `${parsed.years} of relevant, verifiable work` },
    { criterion: 'Communication', weight: 20, lookFor: 'Clear, specific answers with examples' },
    { criterion: 'Availability & fit', weight: 20, lookFor: `${parsed.mode} setup, budget and start date aligned` },
  ];
  return {
    id: `plan-${hash(clean.toLowerCase())}`,
    brief: clean,
    createdAt: new Date().toISOString(),
    parsed,
    title,
    summary: `Hire a ${title.toLowerCase()} (${parsed.mode}${parsed.location !== 'Not specified' ? `, ${parsed.location}` : ''}) with ${skills.join(', ')}. Budget: ${parsed.budget}. Timeline: ${parsed.timeline}.`,
    mustHaves: [
      ...skills.map((s) => `Working experience with ${s}`),
      `${parsed.years} in a comparable role`,
      `Available for a ${parsed.mode.toLowerCase()} setup`,
    ],
    niceToHaves: ['Portfolio or public work samples', 'Experience in a similar industry', 'Mentoring or documentation habits'],
    questions: questionsFor(parsed),
    searchString,
    scorecard,
    outreach: `Hi {{firstName}}, we're hiring a ${title}${parsed.location !== 'Not specified' ? ` in ${parsed.location}` : ''} (${parsed.mode}). Your background with ${skills[0]} stood out. Open to a short intro call this week?`,
    risks: [
      parsed.budget === 'Not specified' ? 'Budget not stated — confirm the range before outreach.' : 'Confirm the budget band with the hiring manager.',
      parsed.skills.length === 0 ? 'No named skills in the brief — add must-have tools to sharpen screening.' : 'Validate claimed skills with a work sample.',
    ],
  };
}

export function planToMarkdown(plan) {
  const list = (items) => items.map((i) => `- ${i}`).join('\n');
  return [
    `# Hiring plan — ${plan.title}`,
    '',
    `**Brief:** ${plan.brief}`,
    '',
    plan.summary,
    '',
    '## Must-haves', list(plan.mustHaves), '',
    '## Nice-to-haves', list(plan.niceToHaves), '',
    '## Screening questions',
    plan.questions.map((q, i) => `${i + 1}. ${q}`).join('\n'), '',
    '## Search string', '```', plan.searchString, '```', '',
    '## Scorecard',
    plan.scorecard.map((s) => `- **${s.criterion} (${s.weight}%)** — ${s.lookFor}`).join('\n'), '',
    '## Outreach', plan.outreach, '',
    '## Risks / confirm first', list(plan.risks), '',
  ].join('\n');
}
