import { SAMPLE_BRIEFS } from '../data/samples.js';

const sampleLabel = (s) => (typeof s === 'string' ? s.slice(0, 42) : s.label || s.title || 'Sample');
const sampleBrief = (s) => (typeof s === 'string' ? s : s.brief || s.text || '');

export default function BriefForm({ brief, onBriefChange, onGenerate }) {
  return (
    <section className="card" id="brief" aria-labelledby="brief-heading">
      <h2 id="brief-heading">Your hiring brief</h2>
      <p className="muted">One sentence is enough — include role, city, work mode, time zone, skills, budget and timeline if you know them.</p>
      <label className="sr-only" htmlFor="brief-input">Hiring brief</label>
      <textarea id="brief-input" value={brief} onChange={(e) => onBriefChange(e.target.value)} rows={4} placeholder="Hire a senior React developer in Karachi, hybrid, UTC+5, 3+ years with TypeScript, PKR 250,000 per month, urgent." />
      <div className="form-row">
        <span className="muted">{brief.trim().length} characters · Ctrl/⌘+Enter to generate</span>
        <button type="button" className="primary" onClick={() => onGenerate(brief)} disabled={!brief.trim()}>Generate hiring plan</button>
      </div>
      <div className="samples" aria-label="Sample briefs">
        {SAMPLE_BRIEFS.map((sample) => (
          <button key={sampleLabel(sample)} type="button" className="chip" onClick={() => { onBriefChange(sampleBrief(sample)); onGenerate(sampleBrief(sample)); }}>{sampleLabel(sample)}</button>
        ))}
      </div>
    </section>
  );
}
