# Manual test checklist

Run through these cases after changing the parser or generated output. Use invented hiring requests, not real candidate or client details.

- [ ] A complete request with role, seniority, location, skills, and experience.
- [ ] A vague request missing most fields; completeness prompts should name what is missing.
- [ ] A request with unusual capitalisation and extra spaces.
- [ ] Editing the generated brief updates the dependent sections consistently.
- [ ] Screening questions stay relevant to the stated role and skills.
- [ ] Boolean search strings remain syntactically readable when copied.
- [ ] Scorecard weights are visible and editable.
- [ ] Outreach text contains no invented company facts, salary, or candidate details.
- [ ] The page remains usable at a narrow mobile width.

Record the input used and the result observed; do not mark a case as passing from memory.

## Conflicting or duplicated input

- [ ] Seniority and years of experience that disagree (for example, "junior" with "8 years") are surfaced for the user to resolve, not silently merged.
- [ ] A skill listed twice, or with different capitalisation, appears once in the brief, screening questions, and Boolean strings.
- [ ] "Remote" together with a named city keeps both facts visible instead of dropping one.
- [ ] Removing a skill from the edited brief also removes it from the scorecard, so no orphan criteria remain.
