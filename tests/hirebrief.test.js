"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { parseBrief, questions, searchString, outreach, planMarkdown, SCORECARD } =
  require("../src/hirebrief.js");

test("parses the AI Engineer sample brief", () => {
  const p = parseBrief(
    "We need a senior AI engineer in Karachi, hybrid, who can build LLM agents " +
    "with Python and LangGraph, evaluate model quality, and mentor two juniors.");
  assert.equal(p.role, "AI Engineer");
  assert.equal(p.seniority, "Senior");
  assert.equal(p.city, "Karachi");
  assert.equal(p.mode, "Hybrid");
  assert.equal(p.timezone, "PKT (UTC+5)");
  assert.deepEqual(p.skills, ["Python", "LangGraph", "LLM"]);
});

test("parses the Frontend Developer sample brief", () => {
  const p = parseBrief(
    "Looking for a junior frontend developer remote in Pakistan with React, " +
    "TypeScript and good UI sense for a fintech dashboard.");
  assert.equal(p.role, "Frontend Developer");
  assert.equal(p.seniority, "Junior");
  assert.equal(p.mode, "Remote");
  assert.ok(p.skills.includes("React"));
  assert.ok(p.skills.includes("TypeScript"));
});

test("parses years of experience and onsite mode", () => {
  const p = parseBrief(
    "Need a data analyst in Lahore onsite, 2 years experience, SQL, Python, " +
    "Power BI, who can explain insights to non-technical managers.");
  assert.equal(p.role, "Data Analyst");
  assert.equal(p.city, "Lahore");
  assert.equal(p.mode, "Onsite");
  assert.equal(p.years, "2+ years");
});

test("unknown brief falls back honestly instead of inventing facts", () => {
  const p = parseBrief("We need someone great to join the team soon.");
  assert.equal(p.role, "Specialist");
  assert.equal(p.city, "To confirm");
  assert.equal(p.mode, "To confirm");
  assert.ok(p.skills.length > 0);
});

test("screening questions, search string and outreach use parsed fields", () => {
  const p = parseBrief("Hiring a product manager remote, senior, B2B SaaS, roadmap, user research and analytics experience.");
  const qs = questions(p);
  assert.equal(qs.length, 5);
  assert.ok(qs[0].includes("Product Manager"));
  assert.ok(searchString(p).includes('"Product Manager"'));
  assert.ok(outreach(p).includes("Senior Product Manager"));
});

test("markdown plan contains every section", () => {
  const text = "We need a senior AI engineer in Karachi, hybrid, Python and LangGraph.";
  const md = planMarkdown(text, parseBrief(text));
  for (const section of ["# Hiring Plan: Senior AI Engineer", "## Screening questions",
                         "## Search string", "## Outreach note", "Karachi (Hybrid)"]) {
    assert.ok(md.includes(section), `missing: ${section}`);
  }
});

test("scorecard weights add up to 100", () => {
  assert.equal(SCORECARD.reduce((sum, [, v]) => sum + v, 0), 100);
});
