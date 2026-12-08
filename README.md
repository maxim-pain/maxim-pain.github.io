# Max Pain — Architecture & Ownership

A redesigned portfolio for a principal embedded engineer, platform architect and technical leader. Target: <https://maxim-pain.github.io/>.

Plain HTML, CSS and JavaScript. **No production dependencies, build step, server, secrets or external application integrations are required.** `.nojekyll` preserves the static output on GitHub Pages.

## Pages

- `index.html`: positioning, animated software map, current platform scope, selected evidence, methods and both CVs.
- `projects.html`: Snke, GM, Munters, Baxter, avionics and motion-control case studies.
- `resume.html`: complete career, separate GM roles, BVR/Elbit continuity, education and CV downloads.
- `contact.html`: current Outlook address, phone, LinkedIn, GitHub and vCard; optional copy-to-clipboard.
- `404.html`: GitHub Pages error page.

`assets/Max-Pain-CV.pdf` is the current three-page short CV. `assets/Max-Pain-CV-Detailed.pdf` is the five-page detailed CV. `assets/Max-Pain-Resume.pdf` remains a compatibility copy of the short CV for older shared links.

## Review locally

Open `index.html` directly, or run this command from the checkout:

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Then visit `http://localhost:3000/`. This command is for the reviewer's own machine; Cloud preview availability depends on the selected environment. No personal data is submitted by the site. Contact uses the visitor's email client.

## Source and content

`data/career.json` stores the approved detailed career records. `scripts/build-pages.py` contains the shared layout and editorial page content. Generated HTML is committed and deploys directly.

After editing those sources:

```sh
python3 scripts/build-pages.py
python3 scripts/check-site.py
node --check assets/main.js
```

PDF files are maintained separately. Do not regenerate approved PDFs from the web page and silently change their content or pagination. The current LinkedIn portrait is the original JPEG supplied by the owner, reused without retouching. The same portrait appears in both current CVs.

## Optional development checks

The website does not need Node. `package.json` contains development-only DOM and CSS checks. Use a compatible Node release as declared there:

```sh
npm install
npm run check:static
npm run check:interactions
```

Checks cover page landmarks, links/anchors, metadata, CV assets, data consistency, CSS parsing, architecture interaction/autoplay, motion controls, OS reduced-motion preference, themes, keyboard/menu behavior, clipboard fallback, print disclosure state and no-JS source content.

**Verification limit:** DOM checks do not render pixels or establish visual layout at every viewport. In the current Cloud chat, browser-control tools were unavailable; no rendered-browser/mobile visual QA is claimed. Complete a visual browser review before publishing.

## Git workflow

Work is on `redesign/platform-portfolio-2026-12`. Main and the live GitHub Pages site are unchanged. This local implementation has not been pushed or merged.

Review the branch and complete visual QA first. Push this branch and open a PR only when that step is requested; merge to the Pages source branch only after approval. The legacy `push.sh` can publish the active checkout and should not be used as a preview command.

## Design

Read [docs/DESIGN.md](docs/DESIGN.md). It documents content scope, visual roles, animation behavior, accessibility and the distinction between technical ownership and people management.
