# Airdata expansion v1

This batch extends the isolated Airdata file with 20 Ant-derived families and 93 representative variants. The catalog combines these with 20 existing Airdata families. It is a library draft; acceptance and production code parity are pending.

## Reuse the snapshot

Use manifest.json and ant-Family.json in this folder. These files retain the source file and variant IDs and complete visible layer geometry for the selected variants. Do not repeat broad Ant or Airdata discovery. Only read a missing state or a changed node.

The native source is the user-supplied Ant Design Community file: https://www.figma.com/design/dbvNE5aLRcNGpijITbzgEo/ . These are editable derivatives rebuilt from actual native trees, not imported published-library instances. Preserve source attribution and applicable original licensing on redistribution. No image-based Avatar/Card variants are included. Source vector geometry is retained; source font and visual colors are adapted to Airdata UI and Airdata semantic variables. Unsupported legacy negative padding is clamped to zero.

## Build and resume

The existing hosted plugin adds a Dựng 20 nhóm + catalog action. It contains a compressed source snapshot, so running it does not fetch the Ant file again. It preserves the previous pilot actions and JSON contract. Completed component sets are reused on a repeat run; unmanaged partial or mismatched sets block automatic adoption. The baseline inventory guard remains enabled.

Existing-file plugin: https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ?try-tool-resource-content-id=58a39ca2-f4b9-4fe4-a952-1625a65914cd&try-tool-resource-type=gen_tool

## Next two coherent passes

1. Complete missing semantic states and calendar panel; normalize public property names; bind repeated helper roles to shared Airdata atoms; preserve all designer overrides. Use these snapshots rather than broad source reads.
2. Validate representative property/state cases, contrast and resize behavior; show composed flight-booking and accounting screens from the resulting instances; record the exact code/Figma parity gaps and seek design acceptance. Do not publish, merge or FINAL LOCK implicitly.

Forty families is a v1 inventory, not proof that every permutation, interaction, theme, and code adapter is already complete. Native result IDs and QA evidence belong in state.json when the running build finishes.

## Current native evidence

The target file contains 20 new sets / 93 representative variants. The catalog contains 40 families / 299 variants and 100 editable instances; it uses the wired Input/Checkbox adapters. All 344 text nodes across the new masters were observed using Airdata UI with shared text-style IDs; no missing styles or other fonts were found in that scoped check. There are 1,139 observed bound-paint nodes across the new masters. Native smoke checks passed for all 20 families: one visible text binding was tested on a disposable instance where text exists; Rate/Skeleton were instance construction checks, not exhaustive interaction tests. All disposable instances were removed. The original 20-set/198-variant baseline inventory guard passed before and after construction and polish.

Four catalog categories were visually reviewed; the corrective pass restored labels, source masks/corners and vector transparency, adapted booking content, and corrected custom Avatar and Drawer preview dimensions. These checks do not establish full state coverage, accessibility compliance, dark mode parity, React parity or production acceptance.

Build from this package with `python3 scripts/build-figma-expansion-hosted.py` from any directory; it resolves its own package root. The prior pilot runtime and standalone plugin are retained. The expanded library is built by the hosted plugin, not by the older standalone manifest.
