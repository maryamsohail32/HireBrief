# Reviewing a generated Boolean search

HireBrief builds Boolean search strings from the role brief. Before using one on a sourcing platform, check it in this order:

1. **Role titles** - keep the exact title plus close synonyms in one OR group; remove titles from a different seniority level.
2. **Must-have skills** - each required skill should be its own AND group, with spelling variants (for example `Node.js` / `NodeJS`) joined by OR.
3. **Location** - confirm the city and remote terms match the brief; a wrong location silently removes good candidates.
4. **Exclusions** - use NOT sparingly. Excluding a common word can remove profiles that mention it in passing.
5. **Result count sanity** - if a search returns almost nothing, relax the least important AND group first; if it returns thousands, add the rarest must-have skill.

A good search is explainable: every group should trace back to a line in the brief.
