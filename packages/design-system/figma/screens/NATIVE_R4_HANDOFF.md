# Native r4 validation attempt — blocked (2026-11-10)

Requested base: `integrate/screens-and-master-recovery` at
`fca3d7548bec8318298c80b6d7041cb5ac82cea0`, UI `20261110.1530-r4`.
Git fetch matched this SHA; original bundle and badge were verified in source.
**Actual native bundle executed: none.** No plugin update or Figma document write.

Execution probes: current managed instance reports running, desktop enabled but
state unknown; no callable desktop JS/computer/Figma tool is offered. No running
Figma/Chrome/X11 process or X11 socket was observed. Chromium 155 launches, but
navigation to the target file fails with ERR_TUNNEL_CONNECTION_FAILED; the
inherited proxy returns CONNECT 403 Forbidden. Segoe UI font lookup resolves to
OpenAI Sans. Missing native execution/control, allowed Figma connectivity and
Segoe UI are blockers; sign-in has not been reached or established as the cause.
No user token, manual sample-text edit, ZIP/import/click/screenshot relay was requested.

## Confirmed source defect and isolated patch

r4 treats `Value === 'A'`, `Value === 'H'` and empty Value as corrupt, then writes
a scenario/text fallback into the public property. The focused host reproduction
against the exact original bundle fails because existing designer Value changes.
Patch branch: `codex/r4-preserve-search-value`, directly from the requested r4 SHA.
Patch UI badge: **20261110.1530-r4-preserve-value**, NOT native-validated r4.

- Existing public Value is authoritative, including A/H, empty and full Vietnamese
  strings. Reused Value is never passed to setProperties. Display mismatch and
  auto-resize are corrected from that property; missing/invalid Value blocks repair.
- Layout repair preserves designer table/header text and row variant overrides;
  it does not repopulate existing tables from scenario samples.
- Targeted test executes the exact integrated bundle with host fixtures. It
  verifies full Value, intentional A/H/empty, custom labels/cells/headers, unchanged
  mock frame IDs and create=0/reuse=4 across two mock reruns. These are **not** the
  four native IDs or proof of native layout/resize/visual acceptance.
- Strict TS passed against official Plugin API 1.142.0; three existing source
  narrowing errors were corrected with runtime guards. No tolerance was changed.
- Integrated/standalone code regenerated; ZIP payloads match generated files byte
  for byte. The Windows-only packaging step is unavailable here; ZIP was created
  and checked with Python zipfile. No generator, master, baseline or token repair.

Targeted reproduction (optional bundle argument points to the original r4 code):
`node packages/design-system/scripts/verify-r4-search-preservation.js [bundle.js]`
Original r4 must fail; patched default bundle passes the host preservation checks.

## Native evidence still required

No before-run live Value/override snapshots, native postflight JSON or PNGs were
captured. Created/reused, four native IDs (`4131:6707`, `4131:7021`, `4131:7335`,
`4131:7675`), 56 prior 2px findings, four resize probes and native rerun remain
unverified. No PASS/acceptance is claimed. A capable authenticated native session
with Segoe UI and permitted Figma connectivity is required for the agent to run
only COMPOSE_SCREENS, collect JSON/four PNGs, inspect actual Vietnamese rendering
at both widths, verify geometry/resize, and rerun without duplicates/override loss.
The public Value rule needs native verification; host fixtures cannot resolve
additional native text-override/renderer behavior.

Machine-readable capability/failure record and artifact hashes:
`native-validation/20261110-r4-capability.json` (NOT native postflight JSON).
No main merge, publication, Figma version update or FINAL LOCK performed.
