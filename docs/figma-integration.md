# Airdata Figma Integration — Master Recovery & Screen Composition

> Historical integration record. For current fonts and Figma onboarding, see the [Designer handoff](../handoff/designer-onboarding.md).

- **Integration branch:** `integrate/screens-and-master-recovery`
- **Integrated source commits**
  - Master rendering recovery (`9f6b0298c30c4bce0b3a30098bacd398539377a2`)
  - Screen composition (`453fbc87ea85be3281e0bbb0d1089fd8de738eb4`)
- **Target document:** `MMpjP9AnveDuv43uqRxMsQ` (page `4085:9840` for Expansion, new page `Airdata / Product Screens` for compositions)

## Integrated Deliverables

1. **Generator Paint & Layout Recovery:**
   - Materialized resolved consumer RGB in `setBoundVariableForPaint` calls via `boundColorPaint(v, consumer)`, eliminating `{r:0,g:0,b:0}` fallback while retaining variable alias bindings across Light/Dark modes.
   - Master sets layout: added automatic 2-column non-overlapping repacking (`160px` gutter) in `finish-v5.ts` after variant growth.
   - Preserved `native-recovery` adapter in `packages/design-system/figma/native-recovery`.

2. **Native Screen Composer & Postflight:**
   - Composes Booking/Ticket and Invoice/AR screens at 1440px and 1024px using existing component instances (`Button 1:548`, `Input 4075:2462`, `Table 4045:2249`, `DatePicker 4103:5307`).
   - Read-only preflight and native postflight (bounds, clipping, responsive widths, column widths, disposable resize clones 1440↔1024, 1x PNG export).

3. **Integrated Plugin Runner:**
   - Packaged at `packages/design-system/figma/integrated-runner/` (`manifest.json`, `code.js`, `ui.html`).
   - Includes 1-Click action (`RUN_ALL_PIPELINE`) executing master audit/repair, screen composition, postflight validation, and native PNG exports.

## Execution Capability & Verification

- **Capability Blocker:** Live Figma Desktop execution is unavailable in headless Node VM. No canvas frames or native PNG screenshots were produced in this headless session.
- **Verification Suites Run:**
  - `verify-master-rendering-recovery.js`: 8/8 checks passed (quantization tolerance 1/510, alias/mode resolution, Card white surface, 0 overlaps, rerun idempotence, instance preservation, 0 black fallbacks).
  - `verify-figma-screen-composer.js`: Host mock preflight, geometry, column widths, resize clones, and rollback verified.
  - `verify-airdata-recovery.js`: 78/78 source hashes verified, catalog 447, InputNumber contract verified.
  - `verify-figma-integrated-runner.js`: Bundle integrity, manifest isolation, zero black fallbacks, action routing verified.
- **Preservation:** Protected baseline `0:1` (20 sets / 198 variants), archive, designer overrides, token bindings, and Segoe UI fonts strictly preserved. No production React or token changes.

## Minimum Steps to Execute in Live Figma Desktop

1. Open https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ in Figma Desktop.
2. In Figma Desktop: Menu → Plugins → Development → Import plugin from manifest...
3. Select `packages/design-system/figma/integrated-runner/manifest.json`.
4. Run the plugin and click **"▶ Chạy toàn bộ (1-Click)"**.
5. The plugin runs preflight, verifies master colors & layout, creates the 4 screen frames on "Airdata / Product Screens", and presents download links for the 4 native PNGs and result JSON.
