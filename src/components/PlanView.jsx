import { planToMarkdown } from '../lib/hirebrief.js';
import { downloadText, slugify } from '../lib/format.js';

function Section({ title, children, onCopy, copyLabel }) {
  return (
    <section className="plan-section">
      <div className="section-head">
        <h3>{title}</h3>
        {onCopy && <button type="button" className="ghost" onClick={onCopy}>{copyLabel || 'Copy'}</button>}
      </div>
      {children}
    </section>
  );
}

export default function PlanView({ plan, onCopy, onSave, isSaved }) {
  if (!plan) {
    return (
      <section className="card empty" id="plan">
        <h2>Your hiring plan will appear here</h2>
        <p className="muted">Generate a plan to get screening questions, a search string, a weighted scorecard and outreach copy.</p>
      </section>
    );
  }
  const p = plan.parsed;
  const markdown = planToMarkdown(plan);
  return (
    <section className="card" id="plan" aria-labelledby="plan-heading">
      <div className="section-head">
        <h2 id="plan-heading">{plan.title}</h2>
        <div className="actions">
          <button type="button" className="ghost" onClick={() => onCopy(markdown, 'Markdown plan')}>Copy Markdown</button>
          <button type="button" className="ghost" onClick={() => downloadText(`${slugify(plan.title)}-hiring-plan.md`, markdown)}>Download .md</button>
          <button type="button" className="primary" onClick={onSave} disabled={isSaved}>{isSaved ? 'Saved' : 'Save plan'}</button>
        </div>
      </div>
      <p>{plan.summary}</p>
      <ul className="chips" aria-label="Parsed brief">
        {[p.level, p.location, p.mode, p.budget, p.years, p.timeline, ...p.skills].map((chip) => <li key={chip}>{chip}</li>)}
      </ul>
      <div className="grid-2">
        <Section title="Must-haves"><ul>{plan.mustHaves.map((i) => <li key={i}>{i}</li>)}</ul></Section>
        <Section title="Nice-to-haves"><ul>{plan.niceToHaves.map((i) => <li key={i}>{i}</li>)}</ul></Section>
      </div>
      <Section title="Screening questions" onCopy={() => onCopy(plan.questions.map((q, i) => `${i + 1}. ${q}`).join('\n'), 'Screening questions')}>
        <ol>{plan.questions.map((q) => <li key={q}>{q}</li>)}</ol>
      </Section>
      <Section title="Search string" onCopy={() => onCopy(plan.searchString, 'Search string')}>
        <code className="code-block">{plan.searchString}</code>
      </Section>
      <Section title="Scorecard">
        <table className="scorecard">
          <thead><tr><th>Criterion</th><th>Weight</th><th>Look for</th></tr></thead>
          <tbody>{plan.scorecard.map((s) => <tr key={s.criterion}><td>{s.criterion}</td><td>{s.weight}%</td><td>{s.lookFor}</td></tr>)}</tbody>
        </table>
      </Section>
      <Section title="Outreach" onCopy={() => onCopy(plan.outreach, 'Outreach message')}><p>{plan.outreach}</p></Section>
      <Section title="Confirm first"><ul>{plan.risks.map((i) => <li key={i}>{i}</li>)}</ul></Section>
    </section>
  );
}
