# Airdata Evolution pilot — current checkpoint

Target: `MMpjP9AnveDuv43uqRxMsQ`, page `Pilot / Airdata Evolution` (`4034:84`).
This is an isolated pilot, not an approved production library release.

## Current workflow

Use **Airdata · Pilot Repair — bản 3** in Figma. Its hosted code is already in
Airdata Team; no ZIP import or CMD is needed for the repair action.

Existing-file link:
https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ?node-id=4045-2339&try-tool-resource-content-id=58a39ca2-f4b9-4fe4-a952-1625a65914cd&try-tool-resource-type=gen_tool

- **Hoàn thiện pilot** reconciles pilot typography, Checkbox and Input, then runs
  native property checks and JSON integration tests on disposable copies.
- **Kiểm tra** is read-only.
- **Cập nhật dữ liệu JSON** accepts the existing `pilot-config.json` schema.
  Pick the JSON file or use the optional localhost bridge. Invalid JSON is
  rejected before changes. For an already migrated pilot, a guarded fast path
  applies only content updates; it does not rerun construction tests or clone
  another library.
- Airdata UI is retained. Native text repair must run in an editor session that
  can load the font. No substitute font is selected.

The agent ran the hosted plugin through the connected browser in the target
file. The user does not need to repeat the migration or manual edit test.

## Verified native outputs

| Family | Variants | Native set ID |
|---|---:|---|
| Cell | 8 | 4042:814 |
| Row | 8 | 4045:966 |
| DataTable | 18 | 4045:2249 |
| Date field | 3 | 4045:2265 |
| Flight Form | 2 | 4045:2338 |
| Checkbox (wired adapter) | 12 | 4072:1973 |
| Input (wired adapter) | 16 | 4075:2462 |
| Glyphs: 12 families × 3 proposed styles | 36 | see state.json |
| Icon Slot colors | 3 | 4038:301 |

Review board: `4045:2339`. Icon board: `4038:302`.
Original foundation inventory remains 20 sets/198 variants, 27 icons,
337 original variables, 13 text styles and 4 effect styles. The icon pilot has
its own 2-variable palette, with 3 inherited color modes.

### Input contract

The new adapter copies the existing eight Input variants and adds the explicit
`Content=value|placeholder` axis (16 variants). `Content=value` wires visible
text to **Value**. `Content=placeholder` wires visible text to **Placeholder**.
Figma does not infer Content from an empty string; this is an explicit design
state. The runtime migrates the three Date field masters and two booking fields,
preserving the text actually visible to the designer and existing label/property
overrides. Config updates write the canonical Value on migrated filled fields.
The error specimen retains its placeholder and its external pilot error label.

The source Input baseline and its other property gaps are not silently repaired.
DatePicker remains a **closed field proposal**: no calendar popup, date parsing,
interactive validation or React implementation is claimed.

### Checkbox contract

Checked/Indeterminate directly control actual vector marks in the isolated
Checkbox copy. Indeterminate is layered above Checked when both booleans are
true. The adapter is propagated into the current cell/row/table examples.
Old cell overlay layers are retained but inactive. Legacy `Pilot Checked` and
`Pilot Mixed` properties remain only to preserve older file structure; use the
nested functional Checkbox properties for current state editing.

### Icons

Outline uses exact exported Airdata source geometry. Filled/Duotone are proposals,
not approved replacements. Icon Slot has 36 preferred swap choices and inherits
Default/Brand/Disabled palette modes. Previous 108/108 native swap/palette checks
establish palette-property persistence, not persistence of arbitrary vector fill
overrides. No Ant master is silently detached or rebranded.

## Native QA evidence

The browser-run hosted result recorded:

- Input: **32/32** native empty/populated binding cases passed.
- Checkbox: **48/48** native Checked/Indeterminate combinations passed.
- JSON changed visible Input Value and all three Date fields on disposable copies.
- A manual Input edit remained after another config application.
- Identical config rerun: **0** value changes.
- Full hosted rerun: **0** new Input/Checkbox masters and **0** further migrations.
- In-scope missing Select/Pagination text styles: **0**.
- All 16 Input variants retain LabelText references and correct Value/Placeholder
  references. Five existing fields were migrated; native Form values and labels
  were visually checked after migration with Airdata UI preserved.
- Disposable test roots were removed from the page; the original board remains
  editable component instances, not an imported raster.

The first native migration revealed that variantProperties cannot be read while
only some variants have a new axis, and individually cloned variants lose property
references. The shared runtime now parses the known original names during
construction, restores all references, and resumes the exact observed 9-variant
partial set `4075:2462` in place. Its IDs are retained. Other unmanaged partial
sets block repair rather than being adopted or deleted.

## Compatibility and source

After migration, the review completion marker is **v2**. Existing v1 Desktop
binaries stop before applying stale Placeholder updates. Use the hosted plugin
above going forward. The standalone runner included in this checkpoint has also
been updated to understand v2 and canonical Value updates; reinstalling it is
optional, not required for the hosted workflow. JSON schema remains version 1.
The optional bridge launcher reads the local file at localhost:43821 and never
serves code or directory listings.

Sources are under `source/packages/design-system/`; the hosted replacements are
in `figma/pilot/hosted/`. `build-figma-pilot-hosted.js` adds checked TypeScript
adapters to the shared JS without disabling compiler checks. Local strict checking
used TypeScript 5.7.3 and official Figma plugin typings 1.142.0; the compiler is a
verification dependency, not bundled with this plugin.

Validated commands from the design-system package:

- `node scripts/verify-phase-06b2c.js`: **127 passed, 0 failed**.
- `node scripts/verify-figma-pilot.js`: construction/preservation/guards pass.
- `node scripts/verify-pilot-input-wiring.js`: Input, Checkbox, config, recovery
  and reference restoration regressions pass in host mocks.
- `node scripts/verify-pilot-config-ui.js`: transport/UI VM checks pass.
- `node scripts/verify-pilot-hosted.js <compiled-code.js> <legacy-v1-source.js>`:
  exact compiled entrypoint, full rerun, fast CONFIG, invalid input, and old-binary
  blocking pass in host VM. These VM checks are separate from native checks above.

No pilot source was pushed to GitHub. An earlier automatic review blocked that
export; the hosted plugin in the same Figma team and this private source package
are the current deliverables. The earlier recovery Draft PR #1 is a separate
checkpoint, not a merged pilot implementation.

## Still pending

- Design acceptance and any decision to adopt pilot components into production.
- Production baseline Input/Checkbox property reconciliation; original masters
  remain protected.
- Full calendar behavior is outside this closed-field pilot.
- Legacy Phase 06B.2C plugin Desktop QA remains a separate item.
- Native localhost transport from the user's machine is optional and not yet
  independently verified; file selection and core JSON integration are supported.

No merge, production publish or FINAL LOCK has occurred.
