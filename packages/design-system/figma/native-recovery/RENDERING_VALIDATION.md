# Native rendering recovery — 2026-11-06

## Verified result

Target: MMpjP9AnveDuv43uqRxMsQ. The Expansion masters really rendered black; this was not simply zoom or Dark mode. Card 4085:9911 had stored RGB(0,0,0) bound to Surface/Default, while resolveForConsumer returned white in Light mode. Catalog instances were already correct.

Native plugin audit initially reported 2,538 RGB discrepancies at an overly strict 0.00001 tolerance, plus 8 overlapping pairs of Expansion sets. The first repair materialized resolved RGB while retaining aliases and moved the 20 owned Expansion sets to nonoverlapping rows. Its postcheck rejected 258 remaining tiny discrepancies; inspection found native 8-bit quantization (e.g. .0862745 vs .0863000). Audit tolerance was corrected to half an 8-bit channel (1/510). This was a validation correction, not a token change.

Final repair rerun and independent audit: 4,468 nodes / 23 sets / 241 variants scanned; 0 paint discrepancies; 0 overlaps; no unresolved aliases; bindings, text, baseline preserved. Rerun mutatedNodeIds=[] and movedSetIds=[] — idempotent. INSTANCE subtrees were excluded, so repair does not assign instance overrides. Card and Collapse native screenshots visually checked after repair: white surfaces and readable text, no black blocks.

Hosted plugin: Airdata · Library Builder, ID 58a39ca2-f4b9-4fe4-a952-1625a65914cd, version f722891ff31aab1b53c4e5b8ddacff621f6df90e. Added controls: Kiểm tra master / Sửa hiển thị master. Existing actions preserved. Strict TypeScript passes against @figma/plugin-typings 1.142.0. Font remains Segoe UI; repair executed in authenticated native Figma plugin context with installed fonts.

Verification covers master rendering, aliases and layout. React parity, accessibility, state layouts and composed screens require separate verification. The 81/81 result is from an earlier run. Generator factories need a source-level regression fix to prevent black fallback paints in later builds.
