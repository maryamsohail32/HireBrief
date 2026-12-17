import { computeCompleteness, normalizeScorecard, planToCsv, planToMarkdown, weightedScore } from '../lib/hirebrief.js';
import { downloadText, slugify } from '../lib/format.js';

function Field({ label, value, onChange, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value || ''} placeholder={placeholder || 'Not stated — add it'} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export default function PlanView({ plan, onChange, onCopy, onSave, saved }) {
  if (!plan) {
    return (
      <section className="card empty" id="plan">
        <h2>Your hiring plan will appear here</h2>
        <p className="muted">Generate a plan to get screening questions, search strings, a weighted scorecard and an outreach note.</p>
      </section>
    );
  }
  const completeness = computeCompleteness(plan);
  const pct = Math.round((completeness.confirmed / completeness.total) * 100);
  const set = (patch) => onChange({ ...plan, ...patch });
  const setRow = (i, patch) => set({ scorecard: plan.scorecard.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  const markdown = planToMarkdown(plan);
  const base = `${slugify(plan.title)}-hiring-plan`;
  return (
    <section className="card" id="plan" aria-labelledby="plan-heading">
      <div className="section-head">
        <h2 id="plan-heading">{plan.title}</h2>
        <button type="button" className="primary" onClick={onSave} disabled={saved}>{saved ? 'Saved ✓' : 'Save plan'}</button>
      </div>
      <p>{plan.summary}</p>
      <div className="meter" aria-label={`Brief completeness ${completeness.confirmed} of ${completeness.total}`}>
        <div className="meter-bar"><span style={{ width: `${pct}%` }} /></div>
        <p className="muted">Brief completeness: {completeness.confirmed}/{completeness.total} confirmed{completeness.missing.length ? ` — To confirm: ${completeness.missing.join(', ')}` : ' — complete'}</p>
      </div>
      <div className="actions">
        <button type="button" className="ghost" onClick={() => onCopy(markdown, 'Markdown plan')}>Copy Markdown</button>
        <button type="button" className="ghost" onClick={() => downloadText(`${base}.md`, markdown, 'text/markdown')}>Download .md</button>
        <button type="button" className="ghost" onClick={() => downloadText(`${base}.json`, JSON.stringify(plan, null, 2), 'application/json')}>Download JSON</button>
        <button type="button" className="ghost" onClick={() => downloadText(`${base}.csv`, planToCsv(plan), 'text/csv')}>Download CSV</button>
        <button type="button" className="ghost" onClick={() => window.print()}>Print / PDF</button>
      </div>
      <h3>Role details (editable)</h3>
      <div className="field-grid">
        <Field label="Title" value={plan.title} onChange={(v) => set({ title: v })} />
        <Field label="Role" value={plan.role} onChange={(v) => set({ role: v })} />
        <Field label="Seniority" value={plan.seniority} onChange={(v) => set({ seniority: v })} /><Field label="Experience (years)" value={plan.years ?? ''} onChange={(v) => set({ years: v === '' ? null : Number(v) })} />
        <Field label="Location" value={plan.location} onChange={(v) => set({ location: v })} />
        <Field label="Work mode" value={plan.workMode} onChange={(v) => set({ workMode: v })} />
        <Field label="Time zone" value={plan.timezone} onChange={(v) => set({ timezone: v })} />
        <Field label="Budget" value={plan.budget} onChange={(v) => set({ budget: v })} />
        <Field label="Timeline" value={plan.timeline} onChange={(v) => set({ timeline: v })} />
        <Field label="Skills (comma separated)" value={(plan.skills || []).join(', ')} onChange={(v) => set({ skills: v.split(',').map((s) => s.trim()).filter(Boolean) })} />
      </div>
      <h3>Must-haves</h3>
      <textarea aria-label="Must-haves, one per line" rows={4} value={(plan.mustHaves || []).join('\n')} onChange={(e) => set({ mustHaves: e.target.value.split('\n') })} />
      <h3>Nice-to-haves</h3>
      <textarea aria-label="Nice-to-haves, one per line" rows={3} value={(plan.niceToHaves || []).join('\n')} onChange={(e) => set({ niceToHaves: e.target.value.split('\n') })} />
      <h3>Screening questions</h3>
      <ol className="questions">
        {(plan.questions || []).map((q, i) => (
          <li key={i}>
            <textarea aria-label={`Screening question ${i + 1}`} rows={2} value={q.question || q} onChange={(e) => set({ questions: plan.questions.map((x, j) => (j === i ? { ...(typeof x === 'object' ? x : {}), question: e.target.value } : x)) })} />
            {q.lookFor && <p className="muted">Look for: {q.lookFor}</p>}
          </li>
        ))}
      </ol>
      <h3>Search strings</h3>
      {[['LinkedIn', 'linkedin'], ['Google X-ray', 'google'], ['GitHub', 'github']].map(([label, key]) => (
        <div className="search-row" key={key}>
          <div><strong>{label}</strong><code>{plan.searchStrings?.[key] || ''}</code></div>
          <button type="button" className="ghost" onClick={() => onCopy(plan.searchStrings?.[key] || '', `${label} search string`)}>Copy</button>
        </div>
      ))}
      <h3>Candidate scorecard</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Criterion</th><th>Weight %</th><th>Rating 0–5</th><th>Notes</th><th /></tr></thead>
          <tbody>
            {(plan.scorecard || []).map((row, i) => (
              <tr key={i}>
                <td><input aria-label="Criterion" value={row.criterion} onChange={(e) => setRow(i, { criterion: e.target.value })} /></td>
                <td><input aria-label="Weight" type="number" min="0" max="100" value={row.weight} onChange={(e) => setRow(i, { weight: Number(e.target.value) })} /></td>
                <td><select aria-label="Rating" value={row.rating || 0} onChange={(e) => setRow(i, { rating: Number(e.target.value) })}>{[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></td>
                <td><input aria-label="Notes" value={row.notes || ''} onChange={(e) => setRow(i, { notes: e.target.value })} /></td>
                <td><button type="button" className="ghost" aria-label={`Remove ${row.criterion}`} onClick={() => set({ scorecard: plan.scorecard.filter((_, j) => j !== i) })}>×</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="form-row">
        <span>Weighted score: <strong>{Math.round(weightedScore(plan.scorecard || []) * 20)} / 100</strong> ({weightedScore(plan.scorecard || [])} / 5) · Verdict: <strong>{weightedScore(plan.scorecard || []) >= 4.25 ? 'Strong yes' : weightedScore(plan.scorecard || []) >= 3 ? 'Borderline' : weightedScore(plan.scorecard || []) > 0 ? 'Not yet' : 'Not rated yet'}</strong> · Total weight: {(plan.scorecard || []).reduce((s, r) => s + (Number(r.weight) || 0), 0)}%</span>
        <span className="actions">
          <button type="button" className="ghost" onClick={() => set({ scorecard: [...plan.scorecard, { criterion: 'New criterion', weight: 0, rating: 0, notes: '' }] })}>Add criterion</button>
          <button type="button" className="ghost" onClick={() => set({ scorecard: normalizeScorecard(plan.scorecard) })}>Normalize to 100%</button>
        </span>
      </div>
      <h3>Outreach note</h3>
      <textarea aria-label="Outreach note" rows={3} value={plan.outreach || ''} onChange={(e) => set({ outreach: e.target.value })} />
      <button type="button" className="ghost" onClick={() => onCopy(plan.outreach || '', 'Outreach note')}>Copy outreach</button>
      {plan.risks && plan.risks.length > 0 && (
        <><h3>Confirm next</h3><ul>{plan.risks.map((r) => <li key={r}>{r}</li>)}</ul></>
      )}
    </section>
  );
}
