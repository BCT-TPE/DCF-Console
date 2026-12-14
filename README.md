# Fitting Tools — local copy

Local copy of the Bike Fitting Contract & Audit Lab, downloaded on 2026-12-01 from
https://bike-fitting-contract-audit-lab-jc.syrupygnome514.chatgpt.site/

## Run

```bash
python3 -m http.server 8766 --bind 127.0.0.1 --directory ~/bike-fitting/fitting-tools
```

Then open http://127.0.0.1:8766/ — it lands on Fitting Tools (`#workspace`).
API Management is at `#contract`.

## Who draws which page (2026-12-14, Decision 3)

- **Audit Center and Equipment** (`#audit`, `#frames`, `#pedals`, `#saddles`, `#categories`,
  `#sizeChartAssignments`, `#assignments`, `#visibility`) come only from `dcf/`, the manager's DCF console.
  `dcf/` is the source of truth; its files are not edited here. Changes go through `dcf-bridge.js`
  (behaviour) and `dcf-shadow.css` (styles).
- This app's own copies of those pages (old Audit Center, catalog list, frame detail, visibility and
  assignment pages, `audit-v40.*`) were deleted. `app.js` keeps the routes (`dcfRoutes`) and draws an
  empty body for them.
- When the manager updates the DCF console, copy the new files into `dcf/`, then check every Equipment
  page and the overrides in `dcf-bridge.js` / `dcf-shadow.css`, which find elements by the DCF markup.

## Change log and before/after review

- `CHANGELOG.md` — text log of every change, newest first.
- `docs/changes/index.html` — before/after screenshots of each change (open the file directly).
- Git: the first commit is the original live site (2026-12-01), so `git diff <first>..HEAD`
  shows every change. After cloning, run `git config core.hooksPath .githooks` once:
  `post-commit` then adds each commit message to `CHANGELOG.md` (in the same commit), and
  `pre-push` stops a push that has a commit missing from it. Add `[skip changelog]` to a commit
  message to leave it out.

## Differences from the live site

- Removed the Cloudflare challenge `<script>` from `index.html` (host-injected, not part of the app).
- Opens on `#workspace` instead of `#audit` when no hash is given.

- **Bug fix (2026-12-01):** on the live site, switching to the Frame Configuration tab
  throws `Cannot set properties of null (setting 'textContent')`, so the Calculate button
  never gets its click handler. `refreshWorkspaceResults()` in `workspace.js` wrote to a
  `.compare-count` element that is not rendered. It now checks the element exists first.
  `index.html` loads `workspace.js?v=10` (was `v=9`) so browsers pick up the change.

- **Progress tracker instead of the contract banner (2026-12-01):** the "Contract-driven
  execution" strip above the page title is removed. A compact 3-step tracker now sits under
  the "Fitting Workspace" title and shows the live state of each API:

  | State | When |
  |---|---|
  | Not run yet | step has not been run |
  | Done (green) + result | e.g. `Inseam 805 mm`, `Size M`, `M · stem 82 mm` |
  | Inputs changed · run again (amber) | inputs changed after the last run (`outdated()`, or body result cleared) |
  | No matching size (amber) | size chart ran but no size fits |
  | Error (red) | no size chart / algorithm assigned to the frame, or the run failed |
  | Skipped | Frame Configuration ran in coordinates mode, so Body Dimension was not needed |

  A manually overridden inseam shows as `Inseam 900 mm · override`.

- **Page reorganised to match the tracker (2026-12-01):** the page now reads top to bottom as
  tracker → **Shared input** → **Step 1 Body Dimension** → **Step 2 Suggested Frame Size** →
  **Step 3 Frame Configuration**.
  - Shared input: biker + frame fields, tagged "Used by step 1" / "Used by steps 2 & 3"; the
    external-app request preview moved here and updates as you type.
  - Each step section has the same number, name, source tag and live status as the tracker,
    its own `POST` endpoint (links to API Contract), and an Input / Output line.
  - Step 1 shows the body-dimension fields (previously a collapsed panel inside the input
    card). They stay attached to `#workspace-form` via the `form` attribute.
  - Steps 2 and 3 are both visible at once (the Suggested size / Frame Configuration tabs are
    gone); the test-algorithm override sits inside step 3.
  - The bottom "Three API response previews" card is removed — each step links to its API.
  - The tracker sticks under the global header on wide screens; clicking a step scrolls to
    its section.
  - **Step 3 follows step 2's size:** after "Get suggested sizes", the best match is carried
    into step 3 (same frame). The step 3 header shows where the size came from:
    `from step 2`, `chosen manually · step 2 suggests L` (amber), or `default size` when step 2
    has not run. Picking another size in step 3 still works.
  - The tracker's stem value is read from the same data the step 3 card displays
    (`configData`). Note: on the live site that card shows fixed demo values
    (stem = 110 − size index × 10), not the selected algorithm's output.
  Code: `wfSuggestedSize`, `wfSizeNote`, `wfStepDefs`, `workflowState`, `workflowSteps`, `wfSectionHead`, `updateWorkflowSteps`,
  `bindWorkflowSteps` and the `workspacePage` wrapper in `contract.js`. `refreshWorkspaceResults`
  is replaced (renders both result cards); `staleWorkspace`, `runBodyDimension`, `runCalculation` and
  `workspaceAlgorithmPanel` are wrapped. Styles: `.wf-*` rules at the end of `style.css` (the
  old `.workspace-contract-strip` CSS is left unused). Texts in EN / 繁中 / 简中 via
  `localized()`. `index.html` now loads `style.css?v=20` and `contract.js?v=17`.

- **Sandbox notice (2026-12-01), Fitting Workspace:** the blue "Integration sandbox" notice is
  removed — its first two points are now shown by the Shared input text and the step tags.
  The "not connected" message is merged into the page description under the title, with the
  second sentence in bold: "Validate API inputs, configured data sources, and frame results in
  a sandbox. **Production data APIs are not connected yet, so results are demo data.**"
  `contract.js?v=19`, `style.css?v=23`.
- **English clean-up (2026-12-01), Fitting Workspace:** in English mode the page no longer
  shows any Chinese. The live site translates by swapping word fragments, which produced
  mixed text such as "計算Frame Configuration". `i18n.js` now starts its `pairs` list with
  ~125 full-sentence English translations for the workspace and its result card, plus a rule in
  `english()` for "尺寸 M 設定" → "Size M setup". Checked by walking every text node, `title`,
  `aria-label` and `placeholder` through all workspace states (each step, stale, coordinates
  mode, no matching size, no size chart, TT frame, algorithm switch, no frame). The exact-sentence
  pairs also apply wherever the same sentence appears on other pages. 繁中 / 简中 modes are
  unchanged. `i18n.js?v=7`.
- **Page shell (2026-12-01), Fitting Workspace (`#workspace`) and API Contract (`#contract`)
  only:** the audit warning bar sits above the breadcrumb (was below), and the small grey
  eyebrow above the page title (e.g. "FITTING WORKSPACE") is hidden. Other pages keep the
  original order and eyebrow. Both are conditions on `page` in `app.js` (the shell template
  and `header()`). The breadcrumb on these two pages also has no background or bottom border
  and sits 10px above the title (`.topbar.is-flat` in `style.css`).
  `index.html` loads `app.js?v=11` and `style.css?v=21`.
- **Step sections aligned (2026-12-02):** the vertical line joining steps 1–3 is removed and the
  step sections no longer have a 48px left indent; the step number sits inline before the title,
  so every section lines up with the Shared input card. `style.css?v=24`.
- **Input-mode tabs (2026-12-02):** in step 3, the Body dimensions / Coordinates radio buttons
  look like the site's pill tabs (`.tabs` style). They are still radio inputs underneath, so
  behaviour and keyboard use are unchanged. CSS only (`.input-mode` rules at the end of
  `style.css`); `style.css?v=25`.
- **Step 3 in one card (2026-12-02):** the "Frame configuration test algorithm" card and the
  calculation/result card are wrapped in one `.card.wf-merged`, divided by a line, so the
  algorithm choice and the result it produces read as one unit. The inner elements keep their ids
  (`#workspace-algorithms`, `#workspace-results`), so re-renders still work.
  `contract.js?v=20`, `style.css?v=26`.
- **Step 3 tidy-up (2026-12-02):** the "Published" pill sits inside the algorithm select (right
  side, before the arrow; clicks pass through to the select). The repeated version (`v1.0`, already
  in the option text) and the "Frame default" note are hidden. The result card's header line
  ("Generates the setup output…") is removed, and the Calculate button sits on the same row
  as the Body dimensions / Coordinates tabs (`.wf-run-row`). It wraps under the tabs on narrow
  screens. Done by a `wfResults` wrapper in `contract.js` that moves the button, plus CSS.
  `contract.js?v=21`, `style.css?v=27`.
- **Step 3 select (2026-12-02):** the divider between the card title and the algorithm select is
  removed, and the select plus its status pill are wrapped in `.wf-select-wrap` (in the
  `workspaceAlgorithmPanel` wrapper), so the Published pill is centred vertically in the select.
  `contract.js?v=22`, `style.css?v=28`.
- **Select arrows (2026-12-02), Fitting Workspace only:** the browser's own arrow sat against the
  right edge and looked off-centre. Every select on the page (shoe size system, gender, frame,
  algorithm, frame size) now uses `appearance:none` with one SVG chevron, vertically centred
  14px from the right edge. Scoped with `.content:has(.wf-flow)`, so other pages are unchanged.
  `style.css?v=29`.
- **Flow fixes (2026-12-02), Fitting Workspace:**
  1. *Step 3 on a default size is not "complete".* If step 3 ran on a size that did not come
     from step 2 (step 2 not run, out of date, or for another frame), the tracker shows it amber as
     `M · stem 90 mm · default size` and it does not count toward "N of 3 steps complete".
     A size chosen by hand after step 2 ran still counts (the hint shows it amber).
  2. *One frame-size control.* The Frame size select moved out of the result card and sits
     next to Calculate (`.wf-run-actions`), so you can pick a size before calculating. The
     size source (`from step 2` / `chosen manually · step 2 suggests M` / `default size`) is a
     hint line under that row instead of the step header. Empty `W.size` defaults to M (or the
     first size), the same fallback Calculate uses.
  3. *Frames without a size chart.* The frame select groups them under "Size chart not
     assigned · step 2 unavailable", after the "Ready" frames. Picking one shows an amber note on
     the bike card.
  Code: the `workflowState` step 3 rule, and `wfResults`, `workspacePage` and `workspaceBike`
  wrappers at the end of `contract.js`. `contract.js?v=24`, `style.css?v=32`.
- **Copy clean-up (2026-12-02), Fitting Workspace:**
  4. Step 2's card head no longer repeats the step title and description (only the button is
     left). Step 1's override hint is shorter: "Calculated values fill in below. Edit one only to
     test an override."
  5. Step 3's algorithm card now says what the override does: "Pick another published algorithm
     to test it here. The production API always uses the algorithm assigned to the frame."
  6. Step 3's "Executed · Standard Setup v1.0 · Published · Frame default" block is folded into
     the execution chain line (`… → **Standard Setup v1.0** · …`).
  7. Calculation toasts say what finished: `Step 2 done · suggested M, carried into step 3`,
     `Step 3 done · M · stem 90 mm`, or `Step 3 ran on the default size M · run step 2 for a
     suggested size` (was always "Completed the required algorithm pipeline").
  Code: `workspacePage`, `wfResults`, `workspaceAlgorithmPanel` and `toast` wrappers at the end of
  `contract.js`. `contract.js?v=26`, `style.css?v=33`.
- **No "STEP N" label (2026-12-02):** the small grey "Step N" eyebrow before each step title is
  hidden (`.wf-sec-step`); the numbered circle already shows the step. `style.css?v=34`.
- **API links (2026-12-02):** each step's `POST /v1/...` button in Fitting Workspace opens API
  Contract with that API selected (`selectedApiId`) on its Request Schema tab. Before, it always
  opened the first API. `contract.js?v=27`.
- **API Contract English clean-up (2026-12-02):** in English mode the API Contract page no longer
  shows Chinese. ~50 full-sentence pairs were added at the start of `pairs` in `i18n.js`. Checked by
  walking every text node, `title`, `aria-label` and `placeholder` on all three APIs × four tabs,
  and both Frame Configuration input modes. Also checked: the Add API, Add field and Edit field
  dialogs. The texts are translated as written. The contract content itself (e.g. Gender
  optional vs required, `inseamMm` vs `legLengthMm`) is not changed yet: it is waiting on PM /
  backend. 繁中 / 简中 unchanged. `i18n.js?v=10`.
- **API Contract flow (2026-12-02):**
  1. *The catalog shows the chain.* "API Catalog" is now "API flow": the three APIs are numbered
     1 → 2 → 3, and between them the fields that are handed on (`bodyDimensions`,
     `recommendedSizes[].size` → `size`, plus a note that step 3 also takes `bodyDimensions` from
     step 1). The field chips are read from the contract data; a chip turns amber if either
     contract no longer has that field. APIs added with Add API are listed under "Other APIs".
  2. *No repeated information.* The blue "Request → … → Response" notice is removed (the same flow
     is in the Execution tab). The API header is one title plus one line (method, endpoint,
     Active, v1); the description stays on the left card only, and the endpoint only on the right.
  3. *Same four tabs for every API:* Request Schema / Execution / Response Schema / JSON Preview.
     For Frame Configuration, Execution shows Algorithm Requirements and Input Mapping one after
     the other. Switching API now keeps the open tab.
  Also: Frame Configuration's Algorithm Requirements / Input Mapping text had Chinese left in
  English mode (missed in the earlier check); 13 pairs added to `i18n.js`.
  Code: `contractPage` and `bindContract` wrappers at the end of `contract.js`; `.ct-*` rules at
  the end of `style.css`. `contract.js?v=29`, `style.css?v=37`, `i18n.js?v=11`.
- **Test link (2026-12-02), API Contract:** each of the three chain APIs has "Test in Fitting
  Tools · step N →" at the right of its title. It opens Fitting Workspace scrolled to that step
  (below the sticky tracker) and briefly outlines the section. It waits for the workspace to finish
  rendering, so it also works on the first visit. Added APIs (not in the chain) have no link.
  `contractPage` / `bindContract` wrappers in `contract.js`, `.ct-test` / `.ct-flash` in
  `style.css`. `contract.js?v=31`, `style.css?v=38`.

Everything else is byte-for-byte the same as the live site.

Data is stored in the browser's localStorage, per origin, so this local copy starts with
the default demo data and does not share data with the live site.

## Type scale

All font sizes use the tokens in `type-scale.css` (loaded last):
11 caption · 12 small · 13 label · 14 body · 16 title · 18 h3 · 20 h2 · 24 stat · 28 h1 · 32 display.
Weights: 400 / 500 / 600 / 700 only. The header is 64px high.
Spacing: every padding, margin and gap is a multiple of 4px (4, 8, 12, 16, 20, 24, 28, 32 …);
only `-1px` border overlaps and `margin:auto` are exempt.

When the PM ships new CSS, add the file to `FILES` in `tools/type-scale.py` and run
`python3 tools/type-scale.py` to snap every `font-size` / `font-weight` back onto the scale and every padding / margin / gap onto the 4px grid
(halves round up: 10 → 12, 18 → 20; 1px → 0).
