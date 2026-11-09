# Phase 06B.2C UI repair validation

## Checkpoint and scope

Validation rerun on 2026-11-05 from commit
`be6a379150e3a1abb0e4c3d196afe830a594e014`, branch
`codex/06b2c-ui-recovery` (existing Draft PR #1).
The initial checkout was clean at `c036cc8bc8c98aa05d0ca733fba8fe418fcbe16b`
on `work`. The requested remote branch resolved to the exact requested commit;
it was checked out without resetting or discarding files. No AGENTS.md files
were found in the checkout or under /workspace.

The original repair, based on `6997947a14a1de5b2d168715b3c373909d8a6454`,
removed duplicate Navigation declarations in the ERROR handler that prevented
inline-script parsing, and allowed the tab bar to wrap. This validation changes
only the browser test harness and this report; no additional plugin UI change
was needed.

## Executed checks

Environment: Node **v24.22.1**, Playwright **1.62.1**, real system Chromium
**155.0.8059.79**, headless, viewports **420×750** and **580×750**.
All three commands below completed with exit status 0 in the final runs.

| Check | Actual result | Evidence scope |
| --- | --- | --- |
| `verify-phase-06b2c.js` | **127 passed, 0 failed** | Node VM with mocked Figma APIs; runtime regression coverage, not Figma Desktop |
| `verify-figma-plugin-ui-vm.js` | **PASS** | Complete inline scripts with DOM mocks; tabs, preflight, Import, Audit and ERROR recovery |
| `verify-figma-plugin-ui.js` | **PASS at both widths**, zero page errors | Real Chromium DOM, layout and interaction; Figma messages/results remain fixtures |
| `git diff --check` | **PASS** | Patch whitespace validation |

### Real Chromium browser coverage

Each width gets a fresh page loaded with the complete, unchanged `ui.html`:

- All inline scripts compile and execute.
- Tabs **1–8** are clicked; each selected pane is visible and exactly one pane
  is active. Every tab button fits horizontally. Every selected pane and the
  document pass horizontal overflow checks at both widths.
- Data Components Dry Run dispatches preflight and disables its button while
  pending. A blocked response displays `Missing required font`, leaves Import
  disabled and sends no Import request. A passing response enables Import and
  renders the `DataTable (24)` plan.
- Import disables its controls while pending and dispatches once. Its response
  dispatches automatic Audit. The Audit response renders its checklist; manual
  Audit dispatches again and disables the Audit button while pending.
- ERROR during manual Audit restores all **15** Dry Run / Import / Audit
  controls across Foundations, Basic, Forms, Navigation and Data groups; the
  Data log contains the error. A new Data Dry Run → Import → automatic Audit
  cycle completes with fixture responses and renders `Retry audit`.
- **16 screenshots** were captured (eight tabs at each width). Images for Data
  Components at 420px and Font Diagnostics at 580px were visually inspected:
  wrapped tabs, readable content and footer controls fit the viewport. Font
  Diagnostics stays in its initial loading state because no Figma font response
  is supplied; this is not a font availability result. Long pane content scrolls.

Initial browser attempts were not passes: the default Playwright browser was
not installed, and explicitly selecting system Chromium then hit a managed
policy rejection of `file://` navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`). The
harness now uses `page.setContent(html)` with the exact HTML and a fixture
transport hook, avoiding file navigation without changing browser policy. Real
Chromium runs outside the command sandbox, which otherwise blocks required
socket/process operations. No TLS or browser verification policy was disabled.
The test now runs the entire interaction sequence independently at each width
and checks a complete Data retry after ERROR.

Commands from the repository root:

```sh
node packages/design-system/scripts/verify-phase-06b2c.js
node packages/design-system/scripts/verify-figma-plugin-ui-vm.js
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium \
  UI_TEST_ARTIFACT_DIR=/tmp/airdata-ui-validation \
  node packages/design-system/scripts/verify-figma-plugin-ui.js
```

`UI_TEST_ARTIFACT_DIR` is optional. Playwright must be resolvable by Node; the
executable override selects an installed Chromium. Final runtime/browser logs
are at `/tmp/airdata-06b2c.log` and `/tmp/airdata-ui-browser.log` in this instance;
screenshots are at `/tmp/airdata-ui-validation/tab-{1..8}-{420,580}.png`.
These temporary files are not committed or durable CI artifacts; rerun the
commands to reproduce them.

## Figma Desktop QA — NOT RUN / still pending

Browser fixture results and VM mocks do **not** establish native Figma behavior.
No Figma Desktop session or live design document was available in this run.
The following remain separate manual checks in Figma Desktop:

- Real font/prerequisite resolution and blocked/passing Dry Run.
- Native Import → Audit against the actual canvas and verification counts.
- Visual review of native components and edit/rerun preservation.
- Real plugin/runtime ERROR recovery in the Desktop host.

This completes the UI browser regression validation of the existing repair,
not the approved Ant/Airdata Table, Form and icon pilot or Desktop QA.
Production React/tokens, locked artifacts, SVG geometry, runtime bundle and
release metadata remain unchanged. No merge, publish, icon migration or
FINAL LOCK was performed.
