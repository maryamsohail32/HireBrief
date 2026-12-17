export default function BriefForm({ brief, onBriefChange, onGenerate, samples, onSample }) {
  return (
    <section className="card" id="brief" aria-labelledby="brief-heading">
      <h2 id="brief-heading">Your hiring brief</h2>
      <p className="muted">One sentence is enough — include role, city, work mode, skills, budget and timeline if you know them.</p>
      <label className="sr-only" htmlFor="brief-input">Hiring brief</label>
      <textarea
        id="brief-input"
        value={brief}
        onChange={(e) => onBriefChange(e.target.value)}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') onGenerate(); }}
        rows={4}
        placeholder="Hire a senior React developer in Karachi, hybrid, 3+ years with TypeScript, PKR 250,000 per month, urgent."
      />
      <div className="form-row">
        <span className="muted">{brief.trim().length} characters · Ctrl+Enter to generate</span>
        <button type="button" className="primary" onClick={onGenerate} disabled={!brief.trim()}>
          Generate hiring plan
        </button>
      </div>
      <div className="samples" aria-label="Sample briefs">
        {samples.map((s) => (
          <button key={s.label} type="button" className="chip" onClick={() => onSample(s.brief)}>{s.label}</button>
        ))}
      </div>
    </section>
  );
}
