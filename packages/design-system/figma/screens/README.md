# Airdata product-screen composition

This is an isolated native-instance composer prepared from the recovered v5
checkpoint. **It has not run against the live Figma document in this session.**
It is not the old standalone pilot runner, does not rebuild the 43-family
library, and does not change the hosted Library Builder version.

The current bounded action and Anti integration instructions are in
[ANTI_HANDOFF.md](ANTI_HANDOFF.md). The user reports repaired Expansion masters
at hosted version `f722891ff31aab1b53c4e5b8ddacff621f6df90e`; that native evidence
was not rerun here. Preserve it; do not rebuild the library.

`scenarios.json` contains realistic Vietnamese booking/ticket and invoice/AR
content, including long company names. `compose-screens.ts` creates a separate
owned page with four frames: two screens at 1440px and 1024px. Each frame uses
linked wired Input, DatePicker, Button and pilot DataTable instances, including
populated, loading and empty specimens. No instances are detached. UI title,
notes and summary text use existing Airdata UI text styles. New surfaces, text
paints and spacing use existing Airdata variables. No master or baseline write
operations are performed.

Exact references: baseline page `0:1`, Button `1:548`, wired Input `4075:2462`,
pilot DataTable `4045:2249`, v5 DatePicker `4103:5307`. Component counts, required
variants, fonts, tokens and property names must resolve or the runner stops.
The original baseline must remain 20 sets / 198 variants. No Ant read is needed.
The strict file-key guard requires `figma.fileKey` to equal
`MMpjP9AnveDuv43uqRxMsQ`; an unavailable key is a blocker, never permission to
mutate an unknown file.

The action now runs read-only preflight, scoped import and native postflight in
one invocation. `native-postflight.ts` returns PNG exports and explicit geometry,
clipping, overlap, text, linkage, alias and disposable resize findings. Native
visual inspection remains separate from these automated checks.

The generated development plugin is at `plugin/manifest.json`. Its permitted
network list is `none`; it does not contact localhost or a remote service. It
only adds a new page/frames to the target file when explicitly run in a capable
Figma session. It does not publish a library or update the hosted plugin. A
second run reuses completed frames without changing any text, overrides or
selection. Partial/duplicate owned frames block adoption. Errors during creation
remove only roots created by that invocation. User pages and unmanaged sibling
content are retained; there is no archive, replacement or delete-user-content
workflow.

## Source and targeted checks

No repository dependencies or lockfiles are changed. Tooling can live outside
the checkout:

```sh
npm install --prefix /tmp/airdata-v1-tooling --no-audit --no-fund \
  typescript@5.6.2 @figma/plugin-typings@1.142.0
NODE_PATH=/tmp/airdata-v1-tooling/node_modules \
  node packages/design-system/scripts/build-figma-screen-composer.js
/tmp/airdata-v1-tooling/node_modules/.bin/tsc \
  packages/design-system/figma/screens/compose-screens.ts \
  packages/design-system/figma/screens/native-postflight.ts \
  packages/design-system/figma/screens/screen-action.ts \
  --strict --noEmit --target ES2020 --lib ES2020 --skipLibCheck \
  --types /tmp/airdata-v1-tooling/node_modules/@figma/plugin-typings
node packages/design-system/scripts/verify-airdata-recovery.js
node packages/design-system/scripts/verify-figma-screen-composer.js
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium \
  node packages/design-system/scripts/verify-figma-screen-composer-ui.js
```

The browser command additionally needs Playwright resolvable by Node (1.62.1 was
available in this environment). The generated JS is checked into this branch
so Figma execution does not require a local compiler. Host tests execute that
exact artifact under mocks enforcing immutable-instance structure. Chromium tests
exercise runner UI messaging only, with fixture responses. Host and browser test results do not certify the Figma document. The native
postflight code exports native screens only when the action actually runs in
Figma; no such execution occurred here.

## What composition exposed and what remains unverified

- The pilot DataTable carries a disabled fourth row. The composer explicitly
  selects the linked row variant per business scenario: cancelled booking is
  disabled, unpaid invoice remains enabled. This does not change the row master.
- Pilot table columns are fixed. The composer overrides new-instance column
  widths to the content width, allows long cell text to wrap and uses taller
  row/header specimens. Column arithmetic and overrides pass host tests; actual
  line heights, clipping, responsive resize and inherited layout behavior still
  require native Figma inspection. These are not mobile-ready screens.
- Error handling and repeat composition preserve existing completed frames and
  designer edits. Re-running intentionally does not apply updated scenario data
  to existing screens. Updates need a separate reviewed reconciliation workflow.
- Both screens currently display state specimens together, not a live loading
  state machine. Filters, primary actions, sorting and pagination are visual
  controls; they do not execute booking, invoicing or accounting operations.
- Figma DatePicker open/close behavior belongs to the inherited v5 prototype.
  Arbitrary date selection, month navigation, parsing/validation and screen
  data filtering remain unimplemented. A changed label does not change its
  November/December 2026 calendar specimen.

## Design / code parity

| Area | Design / prototype | Corresponding code | Remaining gap |
| --- | --- | --- | --- |
| Booking / ticket screen | Composer source and scenarios prepared; live canvas execution pending | Native Plugin API composition code | React page, booking API, ticket workflow and native layout QA |
| Invoice / AR screen | Composer source and scenarios prepared; live canvas execution pending | Native Plugin API composition code | React page, accounting rules, tax, reconciliation and invoice API |
| Input / Button / table | Existing native masters referenced by ID | Production React components exist separately | Native public-property contracts and instance overrides are not certified React parity |
| Calendar / DatePicker | v5 historical native open/close specimens | Recovered Figma construction/prototype code | General date engine, React DatePicker integration and runtime validation |
| 43-family catalog / 447 variants | Historical checkpoint; acceptance pending | Cached Ant sources and v5 builder recovered | Full accessibility, behavior, responsive and code-parity acceptance |

## Live execution blocker

The current session exposes no callable Figma read/write or desktop-control
tools, no Figma credential bindings, and no Figma-domain network allowance.
Remote-desktop capability metadata alone is not a working control tool. The
Airdata document and plugin version were **not read live** and no canvas nodes
were created. A session with supported Figma document/plugin execution access is
required to run this composer, retain returned native IDs, inspect both screens
and fix actual native-layout findings. Do not mark native QA or v1 acceptance
passed based on the source, mocks, browser UI or inherited 81/81 record.
