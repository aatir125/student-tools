# Student Tools — GitHub Pages site

A free, simple set of tools for US high school and college students. Plain static HTML, CSS, and JavaScript — no build step, no server, no tracking, no sign-up. All calculations run in the visitor's browser; nothing typed is stored or sent anywhere.

## Files
- `index.html` — home page with links to all 7 tools
- `styles.css` — shared stylesheet (dark navy header, same look as the other free-tool sites)
- `tools.js` — shared logic (GPA math, final-grade formula, GPA↔percentage, citation formatters), UMD export so Node can require it for tests
- `test.js` — Node tests for the core math/logic (not part of the published site)
- `gpa-calculator.html` — weighted/unweighted GPA on the 4.0 scale (A=4, B=3, C=2, D=1, F=0; honors +0.5, AP/IB +1.0)
- `cumulative-gpa-calculator.html` — combine current GPA/credits with a new term's GPA/credits
- `final-grade-calculator.html` — "what do I need on the final?" using needed = (target − (1−finalWeight)×current) / finalWeight
- `apa-citation-generator.html` — APA 7th edition, book/website/journal, manual entry only
- `mla-citation-generator.html` — MLA 9th edition, book/website/journal, manual entry only
- `chicago-harvard-citation-generator.html` — Chicago 17th edition (notes-bibliography) and Harvard, book/website/journal, manual entry only
- `grade-percentage-converter.html` — GPA ↔ percentage (simple linear method % = GPA/4.0×100) plus the common US letter-grade scale table
- `sitemap.xml` — all pages under https://aatir125.github.io/student-tools/

## Formulas
- GPA: (grade points × credits, summed) ÷ total credits. Weighted: honors +0.5, AP/IB +1.0 grade points.
- Cumulative GPA: (current GPA × current credits + new GPA × new credits) ÷ (current credits + new credits)
- Final grade needed: (target − (1 − finalWeight) × current) ÷ finalWeight
- GPA → percentage: GPA ÷ 4.0 × 100 (simple linear method). Percentage → GPA: percentage ÷ 100 × 4.0.
- Citations: APA 7th edition, MLA 9th edition, Chicago 17th edition (notes-bibliography), Harvard (Cite Them Right style). All manual entry — no DOI/URL auto-lookup, which would need a live API.

## Verified math (checked with a Node test before publishing — 68 tests, all passing)
- Unweighted GPA: A (3 cr), B (4 cr), C (3 cr) = (12+12+6)/10 = 3.0
- Weighted GPA: A in AP (3 cr) + B in honors (3 cr) = (15+10.5)/6 = 4.25
- Cumulative GPA: 3.20 over 60 credits + 3.80 over 15 credits = 249/75 = 3.32
- Final grade: current 85%, final worth 30%, target 90% → needed 101.67% (impossible); target 80% → needed 68.33%
- GPA ↔ percentage: 3.0 GPA = 75%; 85% = 3.40 GPA
- Citations: APA/MLA/Chicago/Harvard book, website, and journal outputs checked for correct author, year, title, volume/issue, pages, DOI, and date formats

## How to publish (only after Aria approves)
1. On GitHub, create a public repository named `student-tools`.
2. Upload all site files in this folder to the repository's `main` branch (root of the repo, not a subfolder). Do not upload `test.js`.
3. Go to repo **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main → /(root) → Save**.
4. Wait a few minutes — the site goes live at https://aatir125.github.io/student-tools/

## Notes
- Every tool page carries a "for education only" note, a how-it-works/formula section, a worked example with real numbers, and a short FAQ.
- Every page links back to `index.html` from the header and footer.
- Citation generators use manual form entry only — they do not promise DOI/URL auto-lookup.
- Grading scales vary by school; each page states the scale it uses and tells the reader to check their school's handbook.
- Nothing is published yet — local files only.
