import { useState } from 'react';
import { formatDate } from '../lib/format.js';

export default function HistoryPanel({ history, activeId, onLoad, onDelete, onClear }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const visible = q ? history.filter((p) => `${p.title} ${p.brief}`.toLowerCase().includes(q)) : history;
  return (
    <section className="card" id="history" aria-labelledby="history-heading">
      <div className="section-head">
        <h2 id="history-heading">Saved plans</h2>
        {history.length > 0 && <button type="button" className="ghost danger" onClick={onClear}>Clear all</button>}
      </div>
      {history.length > 0 && (
        <input className="search" type="search" placeholder="Search saved plans…" aria-label="Search saved plans" value={query} onChange={(e) => setQuery(e.target.value)} />
      )}
      {history.length === 0 ? (
        <p className="muted">No saved plans yet. Generate a plan and choose “Save plan” — it stays in this browser only.</p>
      ) : visible.length === 0 ? (
        <p className="muted">No saved plans match “{query}”.</p>
      ) : (
        <ul className="history-list">
          {visible.map((plan) => (
            <li key={plan.id} className={plan.id === activeId ? 'active' : ''}>
              <div>
                <strong>{plan.title}</strong> <span className="muted">· {formatDate(plan.createdAt)}</span>
                <p className="muted history-brief">{plan.brief}</p>
              </div>
              <div className="actions">
                <button type="button" className="ghost" onClick={() => onLoad(plan)}>Load</button>
                <button type="button" className="ghost danger" onClick={() => onDelete(plan.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
