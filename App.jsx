import { useCallback, useEffect, useRef, useState } from "react";
import BriefForm from "./components/BriefForm.jsx";
import Header from "./components/Header.jsx";
import HistoryPanel from "./components/HistoryPanel.jsx";
import PlanView from "./components/PlanView.jsx";
import { SAMPLE_BRIEFS } from "./data/samples.js";
import { createPlan } from "./lib/hirebrief.js";
import {
  loadHistory,
  removePlan,
  saveHistory,
  upsertPlan,
} from "./lib/storage.js";

export default function App() {
  const [brief, setBrief] = useState(SAMPLE_BRIEFS[0].brief);
  const [plan, setPlan] = useState(() => createPlan(SAMPLE_BRIEFS[0].brief));
  const [history, setHistory] = useState(() => loadHistory());
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2400);
  }, []);

  const generate = useCallback(
    (text) => {
      if (!text.trim()) return;
      setBrief(text);
      setPlan(createPlan(text));
    },
    [],
  );

  // Cmd/Ctrl + Enter regenerates from anywhere on the page.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") generate(brief);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [brief, generate]);

  const copy = useCallback(
    async (text, message) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(message);
      } catch {
        showToast("Copy failed in this browser - select the text manually.");
      }
    },
    [showToast],
  );

  const persist = (next) => setHistory(saveHistory(next));

  const saveCurrent = () => {
    persist(upsertPlan(history, plan));
    showToast("Plan saved to this browser.");
  };

  const loadSaved = (saved) => {
    setBrief(saved.brief);
    setPlan(saved);
    showToast("Saved plan loaded.");
  };

  const isSaved = history.some(
    (p) => p.id === plan.id && JSON.stringify(p) === JSON.stringify(plan),
  );

  return (
    <main className="wrap">
      <Header />

      <section className="hero">
        <p className="eyebrow">For founders and hiring teams</p>
        <h1>
          One sentence in.
          <br />
          A <em>hiring plan</em> out.
        </h1>
        <p className="sub">
          Founders think in rough sentences, recruiters need structure.
          HireBrief turns that one messy sentence into a proper search and
          screening plan: role, must-have skills, seniority, location,
          screening questions, search strings, an editable scorecard and an
          outreach note.
        </p>
      </section>

      <div className="strip" aria-hidden="true">
        {[
          "Role",
          "Skills",
          "Screening questions",
          "Search strings",
          "Scorecard",
          "Outreach note",
          "Saved history",
          "Export",
        ].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>

      <div className="grid">
        <div className="left-col">
          <BriefForm
            brief={brief}
            onBriefChange={setBrief}
            onGenerate={generate}
          />
          <HistoryPanel
            history={history}
            activeId={plan.id}
            onLoad={loadSaved}
            onDelete={(id) => persist(removePlan(history, id))}
            onClear={() => persist([])}
          />
        </div>

        <PlanView
          plan={plan}
          onChange={setPlan}
          onCopy={copy}
          onSave={saveCurrent}
          saved={isSaved}
        />
      </div>

      <footer className="footer">
        HireBrief by Maryam Sohail Ahmed · MSA. Rule-based and transparent by
        design: no candidate data is collected and saved plans never leave
        this browser.
      </footer>

      <div className={toast ? "toast show" : "toast"} role="status">
        {toast}
      </div>
    </main>
  );
}
