import { formatDate } from '../lib/format.js';

export default function HistoryPanel({ history, onLoad, onRemove, onClear }) {
  return (
    <section className="card" id="history" aria-labelledby="history-heading">
      <div className="section-head">
        <h2 id="history-heading">Saved plans</h2>
        {history.length > 0 && <button type="button" className="ghost" onClick={onClear}>Clear all</button>}
      </div>
      {history.length === 0 ? (
        <p className="muted">No saved plans yet. Generate a plan and choose “Save plan” — it stays in this browser only.</p>
      ) : (
        <ul className="history-list">
          {history.map((plan) => (
            <li key={plan.id}>
              <div>
                <strong>{plan.title}</strong>
                <span className="muted"> · {formatDate(plan.createdAt)}</span>
                <p className="muted history-brief">{plan.brief}</p>
              </div>
              <div className="actions">
                <button type="button" className="ghost" onClick={() => onLoad(plan)}>Load</button>
                <button type="button" className="ghost danger" onClick={() => onRemove(plan.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
