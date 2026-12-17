const KEY = 'hirebrief:history:v1';
const MAX = 20;

export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((p) => p && p.id && p.brief) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history) {
  const trimmed = history.slice(0, MAX);
  try { localStorage.setItem(KEY, JSON.stringify(trimmed)); } catch { /* storage unavailable */ }
  return trimmed;
}

export function upsertPlan(history, plan) {
  return saveHistory([plan, ...history.filter((p) => p.id !== plan.id)]);
}

export function removePlan(history, id) {
  return saveHistory(history.filter((p) => p.id !== id));
}

export function clearHistory() {
  try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  return [];
}
