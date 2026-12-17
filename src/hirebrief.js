"use strict";
/*
 * HireBrief core logic.
 * Transparent rule-based parsing: every output can be traced back to a
 * keyword in the founder's sentence. No candidate data is collected and
 * nothing leaves the browser.
 */

const SKILLS = ["Python", "LangGraph", "LLM", "RAG", "Machine Learning", "SQL",
  "React", "TypeScript", "JavaScript", "Power BI", "Excel", "Node.js", "FastAPI",
  "Docker", "AWS", "Azure", "Figma", "Product Management", "Roadmap",
  "User Research", "Analytics", "Sales", "Marketing", "SEO", "Content",
  "Data Analysis", "Statistics", "NLP", "Computer Vision", "MCP", "Streamlit",
  "PostgreSQL", "MongoDB", "SaaS"];

const ROLES = [
  ["AI Engineer", ["ai engineer", "llm", "langgraph", "agent"]],
  ["Frontend Developer", ["frontend", "front-end", "react"]],
  ["Data Analyst", ["data analyst", "power bi"]],
  ["Product Manager", ["product manager", "roadmap"]],
  ["Backend Developer", ["backend", "back-end", "api"]],
  ["Data Scientist", ["data scientist", "machine learning"]],
  ["Designer", ["designer", "figma", "ui"]],
  ["Marketing Specialist", ["marketing", "seo", "content"]],
];

const CITIES = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
  "Multan", "Peshawar", "Quetta", "Dubai", "London", "New York"];
const PAKISTAN_CITIES = CITIES.slice(0, 8);

function has(text, word) {
  return text.toLowerCase().includes(word.toLowerCase());
}

/** Parse one rough hiring sentence into structured fields. */
function parseBrief(text) {
  const role = (ROLES.find((r) => r[1].some((k) => has(text, k))) || ["Specialist"])[0];
  const seniority = has(text, "senior") ? "Senior"
    : has(text, "junior") ? "Junior"
    : has(text, "lead") ? "Lead"
    : has(text, "intern") ? "Intern" : "Mid-level";
  const city = CITIES.find((c) => has(text, c)) || (has(text, "remote") ? "Remote" : "To confirm");
  const mode = has(text, "hybrid") ? "Hybrid"
    : has(text, "onsite") || has(text, "on-site") ? "Onsite"
    : has(text, "remote") ? "Remote" : "To confirm";
  const skills = SKILLS.filter((s) => has(text, s));
  const years = (text.match(/(\d+)\+?\s*(years|yrs)/i) || [])[1];
  const timezone = PAKISTAN_CITIES.includes(city) ? "PKT (UTC+5)"
    : mode === "Remote" ? "Confirm overlap" : "To confirm";
  return {
    role, seniority, city, mode, timezone,
    skills: skills.length ? skills : ["Communication", "Problem solving", "Ownership"],
    years: years ? years + "+ years" : "Judge by portfolio",
  };
}

function questions(p) {
  return [
    `Walk me through a recent ${p.role} project you owned end to end. What was your exact contribution?`,
    `Which of these have you used in production: ${p.skills.slice(0, 4).join(", ")}? Show one concrete example.`,
    "How do you check quality before shipping, and what do you do when results look good but may be misleading?",
    `This role is ${p.mode.toLowerCase()} from ${p.city}. Are you comfortable with that setup and ${p.timezone} collaboration hours?`,
    "What would you build or improve in your first 30 days, and how would we measure success?",
  ];
}

function searchString(p) {
  return `("${p.role}" OR "${p.seniority} ${p.role}") AND (${p.skills.slice(0, 4).map((s) => '"' + s + '"').join(" OR ")}) AND ("${p.city}" OR "${p.mode}")`;
}

function outreach(p) {
  return `Assalamualaikum, I am reaching out about a ${p.seniority} ${p.role} opportunity (${p.mode}, ${p.city}). Your work with ${p.skills.slice(0, 3).join(", ")} looks relevant. Would you be open to a short conversation this week? I can share the role brief and screening process upfront.`;
}

const SCORECARD = [
  ["Relevant proof of work", 40],
  ["Technical depth in must-have skills", 30],
  ["Communication and ownership", 20],
  ["Availability and location fit", 10],
];

function planMarkdown(text, p) {
  return `# Hiring Plan: ${p.seniority} ${p.role}\n\nBrief: ${text}\n\nLocation: ${p.city} (${p.mode})\nTimezone: ${p.timezone}\nExperience: ${p.years}\nMust-have skills: ${p.skills.join(", ")}\n\n## Screening questions\n${questions(p).map((x) => "- " + x).join("\n")}\n\n## Search string\n${searchString(p)}\n\n## Outreach note\n${outreach(p)}`;
}

const api = { SKILLS, ROLES, CITIES, parseBrief, questions, searchString, outreach, SCORECARD, planMarkdown };

if (typeof module !== "undefined" && module.exports) {
  module.exports = api;
}

/* ---------- Browser wiring (skipped under Node/tests) ---------- */
if (typeof document !== "undefined") {
  let current = "";

  function render() {
    const briefEl = document.getElementById("brief");
    const text = briefEl.value.trim();
    if (!text) return;
    document.getElementById("count").textContent = text.split(/\s+/).length + " words";
    const p = parseBrief(text);
    current = planMarkdown(text, p);
    const out = document.getElementById("output");
    out.innerHTML = `
 <div class="out-head"><h2>${p.seniority} ${p.role}</h2><span class="stamp">Plan ready</span></div>
 <p class="brief-quote">"${text}"</p>
 <div class="tiles"><div class="tile"><b>${p.city}</b><span>Location</span></div><div class="tile"><b>${p.mode}</b><span>Work mode</span></div><div class="tile"><b>${p.timezone}</b><span>Timezone</span></div></div>
 <h3>Must-have skills</h3><div>${p.skills.map((s) => `<span class="pill">${s}</span>`).join("")}</div>
 <h3>Experience signal</h3><p class="note" style="margin:0">${p.years}. Verify with a work sample, not only years on a CV.</p>
 <h3>Screening questions</h3><ul>${questions(p).map((q) => `<li>${q}</li>`).join("")}</ul>
 <h3>LinkedIn / Google search string</h3><code>${searchString(p)}</code>
 <h3>Candidate scorecard</h3>
 ${SCORECARD.map(([n, v]) => `<div class="score-row"><span style="flex:0 0 46%">${n}</span><span class="bar"><span class="fill" style="display:block;width:${v * 2.2}%"></span></span><b>${v}%</b></div>`).join("")}
 <h3>Outreach note</h3><div class="outreach">${outreach(p)}</div>
 <div class="actions"><button id="copyBtn" type="button">Copy plan</button><button id="dlBtn" type="button">Download .md</button></div>`;
    out.classList.remove("pop"); void out.offsetWidth; out.classList.add("pop");
    document.getElementById("copyBtn").onclick = copyPlan;
    document.getElementById("dlBtn").onclick = downloadPlan;
  }

  async function copyPlan() {
    try { await navigator.clipboard.writeText(current); } catch (e) { /* clipboard may be unavailable */ }
    const t = document.getElementById("toast");
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2200);
  }

  function downloadPlan() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([current], { type: "text/markdown" }));
    a.download = "hiring-plan.md";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("generate").onclick = render;
    document.getElementById("brief").addEventListener("input", (e) => {
      const v = e.target.value.trim();
      document.getElementById("count").textContent = v ? v.split(/\s+/).length + " words" : "";
    });
    document.querySelectorAll(".chip").forEach((b) => {
      b.onclick = () => { document.getElementById("brief").value = b.dataset.ex; render(); };
    });
    render();
  });
}
