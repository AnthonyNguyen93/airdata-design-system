# Native rendering defect — confirmed, not fixed

Target: MMpjP9AnveDuv43uqRxMsQ, Expansion page 4085:9840.
Reported by user after Codex screen-composition handoff cc85eac6686016b2a064b38e005b14979317a004 on codex/v1-screen-composition.

Confirmed read-only samples:
- Card set 4085:10005, component 4085:9911: fills[0].color is RGB(0,0,0) while its bound alias is VariableID:1:251.
- Collapse set 4085:10231, child frame 4085:10007: same black stored RGB and same semantic alias.
- VariableID:1:251 is Semantic / Color / Surface / Default, collection DS / Semantic, Light mode 1:2.
- Alias target VariableID:1:66 is Primitive / Color / Neutral / 0 with RGBA(1,1,1,1).
- resolveForConsumer(Card component) returns white RGBA(1,1,1,1), despite the stored black paint RGB.
- Native screenshot of Card masters renders black; corresponding catalog samples render white and readable. Therefore this is not explained solely by low zoom or a Dark semantic mode.

Working hypothesis: unresolved/stale paint fallback RGB on generated masters. Prove the root cause and repair only mismatches, preserving variable bindings and modes. Do not replace tokens with hardcoded white or force Light mode globally.

Also inspect master-set overlap: v5 expands seven sets and resizes their grids without repacking the entire Expansion page. The user screenshot shows family bounds/titles overlapping. Measure actual bounds before moving anything; move only exact generated set IDs and preserve unmanaged designer nodes.

Acceptance:
1. Report before/after fill/stroke mismatch counts using each variable's resolveForConsumer on its actual owning node.
2. Preserve alias IDs, paint opacity, node opacity, text values, main-component IDs, instance overrides and mode settings.
3. Audit both masters and instances, including standalone native exports. Catalog-only preview QA is insufficient.
4. Load exact fonts in the native execution session before touching Text nodes. Cloud MCP currently cannot load Segoe UI Regular; do not substitute Inter.
5. Preserve baseline Page 1 (20 sets / 198 variants), token values, archive and all unmanaged content.
6. Add source regression coverage, idempotent audit/repair, native visual evidence, and a measurable master-layout overlap check.

The previous 81/81 batch did not cover stored-paint fallback mismatch or complete master-page layout. Do not reuse it as proof these defects are fixed.
