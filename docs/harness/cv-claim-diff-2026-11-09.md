# Site versus CV claim diff, 2026-11-09

Source of truth: `Diego_Souza_AI_Engineer_EVT_PT.docx` at the lab root (text approved by the owner on 2026-11-06). Compared against `src/content/**/*.ts`, `index.html` and `src/**/*.tsx`. Automated text comparison plus a manual read of `src/content/profile.ts`; it is not an independent review.

## Method
1. Extract every paragraph of the CV from `word/document.xml`.
2. Every number in the CV must appear somewhere in the site content.
3. Every number in `profile.ts` (links removed) must appear in the CV.
4. Every skill term of the CV skills block must appear in the site content.
5. Manual check of roles, organisations, places and date ranges.

## Result
- Numbers: all CV numbers are on the site (20%, 100%, 97.27%, 95.74%, 2 to 4 million visits, team of 5, 4 steps, 4 and 2 and 1 years). No number on the site contradicts the CV. The only numbers in `profile.ts` that are not in the CV are `11` and `31`, which come from approval dates in a code comment (2026-10-31, 2026-11-06).
- Roles, organisations, places and date ranges: the five jobs (Intra, Yamaha via Compass UOL, BRISA, UFCA, Chama), the three education entries, the project (newsAR), the two publications, the six certifications and the three languages match the CV.
- Skills: ten CV skill strings are not found verbatim. They are formatting variants, not missing claims: the acronym is expanded in the CV ("Claude API (Anthropic)", "MCP (Model Context Protocol)", "RAG (Retrieval-Augmented Generation)", "LLMs (Large Language Models)", "tool use (function calling)", "Spec-Driven Development (SDD)") or translated ("sistemas multiagente", "controle de custo de modelos"). `GenAI` is the only one with no equivalent term on the site. The site says "generative AI".
- CV draft notice on Experience: not found in `ui.ts`, `profile.ts` or `cases.ts`.

## Decision for the owner
- Keep "generative AI" or add the literal term `GenAI` where skills are listed. No change was made.
- The career facts are the owner's own statement. None is a measured result, and the code keeps them out of the measured-numbers path.

## Status
Claim diff: DONE (automated). Human review of the site against the CV: still the owner's.
