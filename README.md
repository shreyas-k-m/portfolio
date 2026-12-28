# Shreyas K M - Graphite + Amber Portfolio (v4)

A responsive Graphite + Amber portfolio with Shreyas's resume-based content.
Plain HTML, CSS and JavaScript; no build step or external runtime dependencies.

## Open the website

Extract the ZIP and open `index.html` in your browser. All page sections, filters,
local demos and the original resume download work offline.

Optional local server, from this folder:

    python -m http.server 8000

Then open `http://localhost:8000`.

The separately delivered `shreyas-portfolio-v4-preview.html` is a single-file
version. It embeds the CSS, JavaScript, resume text and original DOCX bytes, so
its resume download does not depend on the ZIP. Open it in a browser to use the
interactive features if the chat's file preview does not run JavaScript.

## What's included

- `index.html`: static profile, four real project accordions, six skill groups,
  approach, contact placeholders and three clearly separate portfolio demos.
- `style.css`: Graphite + Amber theme, responsive layouts and animation.
- `script.js`: navigation, project filters, native dialogs, demos, downloads,
  reduced-motion support and quick navigation.
- `config.js`: editable contact links and the original resume path.
- `resume-data.js`: professional content extracted from the supplied resume.
- `assets/Shreyas-K-M-Resume.docx`: the original, unmodified resume.
- `favicon.svg`: local site icon.
- `build_preview.py`: optional standard-library Python script to rebuild a
  standalone `preview.html` after editing.
- `CONTENT_NOTES.md`: content provenance and factual boundaries.
- `TESTING.md` and `test-results.json`: tests of this revision and limitations.

## Resume content retained from v3

The headline identifies Shreyas as a Test Engineer focused on automation, with
**4.5+ years** preserved from the resume. The page now features ME Upgrade,
Gainwell Medicaid, Intelligent Command and EMS (Equipment Management System),
with original dates, project descriptions and responsibilities. Domain filters
and expandable cards make the detailed experience navigable.

The toolkit includes Selenium WebDriver (Java, C#), TestNG, manual testing,
JIRA, Git, Maven, GSMART, ALM, Java, C#, Python (Basics), HTML, CSS, Agile,
Scrum, SDLC and STLC. Selenium Quantum X is identified in the ME Upgrade context.
The previous placeholder resume draft is removed and replaced by an actual
resume viewer and download.

## Personalize before publishing

Edit `config.js` to add your email, LinkedIn and GitHub URLs. Empty strings show
placeholders with helpful messages; they do not route to invented profiles.
Only publish details you are comfortable sharing publicly.

Edit `index.html` for main-page text. Edit `resume-data.js` for the resume viewer.
Replace the DOCX in `assets/` when updating the source resume. The standalone
preview is a separate embedded copy; run `python build_preview.py` to create
`preview.html` after changes, or use the multi-file site directly. **The source ZIP is the editable version.**

No education, certificates, employer tenure, exact proficiency scores or
numerical achievements have been invented. Consult `CONTENT_NOTES.md`.

## Interactions

- Filter four real projects by domain; expand/collapse each project's details.
- Download the original Word resume or read/print its HTML overview.
- Ctrl+K / Command+K opens quick navigation.
- Browser checks run six actual, narrow assertions on this page; the JSON report
  is downloadable. Passing these is not a full accessibility/security audit.
- JSON validation runs locally; no input is transmitted to any server.
- The pipeline is explicitly an illustration, not a real CI/CD integration.
- Pause/resume animation; the OS reduced-motion preference takes precedence.
- Native dialogs support keyboard navigation and Escape to close.

Without JavaScript, the profile, project accordions, skills and packaged resume
link remain usable. Filters, dialogs, demos and configurable profile links need
JavaScript. The only locally stored value is the animation preference.

## Hosting

Copy the folder contents to a static website host. Preserve the assets folder
and the relative file paths. No backend or dependencies are needed. This package
is not a public deployment. Review client/project confidentiality and fill in
contact placeholders before publishing.

## Graphite + Amber theme (v4)

The presentation uses graphite `#151515`, amber `#FBBF24`, and silver `#D4D4D8`.
Project cards, toolkit tiles, dialogs, mobile navigation, the orbit illustration,
contact section, favicon and browser theme color all use the new palette.
Glow is deliberately restrained. Layout, professional content and behavior
are retained from v3. Green is reserved for passing test results; failures
remain red and running states use warm amber.

The primary colors are editable at the top of `style.css`. SVG illustration
colors are in `index.html`, and the site icon is in `favicon.svg`. Rebuild
`preview.html` with `python build_preview.py` after changing source files.
