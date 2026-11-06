# Screen owner → Anti: integration checkpoint

Branch `codex/v1-screen-composition`, continued from `cc85eac6686016b2a064b38e005b14979317a004`.
Only screen-composition code, its build/tests and handoff changed. Core generator,
paint/layout recovery and production files are untouched; Anti owns those.

**Inherited live evidence (not rerun):** target `MMpjP9AnveDuv43uqRxMsQ`, Library
Builder `58a39ca2-f4b9-4fe4-a952-1625a65914cd`, version
`f722891ff31aab1b53c4e5b8ddacff621f6df90e`; 4,468 nodes / 23 sets / 241 variants,
zero paint discrepancies/overlaps/unresolved aliases; idempotent, bindings/text/
baseline preserved. Keep repaired masters. RGB tolerance 1/510 is quantization
handling, not a token change. Factory regression fix remains Anti's work.
Updated backup/native-recovery instructions were not available locally.

**One action: `COMPOSE_SCREENS`.** Append `compose-screens.ts`,
`native-postflight.ts`, `screen-action.ts`, and `scenarios.json` to the hosted
builder, then call `installAirdataScreenAction(figma, scenarios)`. It delegates
other messages to the prior handler. Add one UI sender and route only responses
with `action: 'COMPOSE_SCREENS'`. Do not replace existing Library Builder UI/actions
with standalone `plugin/code.js`/`plugin/ui.html`; these are a development runner.
No source Ant scan, library regeneration or hosted publication is needed here.

Pipeline: read-only exact-ID/count/variant/property/font/alias/baseline preflight;
import missing managed booking/accounting roots at 1440/1024; preserve completed
screens/designer overrides; rollback only new roots on import error. New roots
are placed below existing content. Only newly created instances get overrides.
Only this composer's new paints materialize resolved RGB while keeping aliases.
Postflight checks bounds, clipping/text overflow, overlaps, Segoe UI/styles,
mainComponent, columns, owned paint aliases/RGB (skips INSTANCE paint trees),
1440↔1024 disposable resize clones, and before/after master/reuse snapshots.
Clones are removed in finally. Four PNGs plus issue JSON are returned; failures
are exposed, never silently repaired. PNG visual inspection remains required.

**Actual checks:** strict TS 5.6.2 / Plugin API 1.142.0 passed; exact generated-code
host tests passed (negative geometry/alias/font/overlap, tolerance, preflight,
rollback, preservation, legacy dispatch/concurrency); Chromium 155 runner UI
passed with fixtures (progress, ERROR/retry, warnings, PNG/report links).
**Blocker:** no callable Figma read/write/desktop tool. Zero live screen IDs,
PNG exports or native resize proof here. Mocks intentionally lack native layout;
postflight rejects their unsolved geometry. Inherited 81/81 was not rerun.

Next capable session: run action, inspect all four native PNGs, resolve native
findings only inside managed screen nodes, rerun and retain IDs/results proving
preservation. No manual sample-text edit is needed. Native acceptance, a11y,
React/business parity and general date-engine behavior remain pending.
No main merge, publication, hosted-version update or FINAL LOCK performed.
