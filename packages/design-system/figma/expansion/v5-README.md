# Airdata v5 — state and calendar pass

Target: MMpjP9AnveDuv43uqRxMsQ. Continue the 20 existing Ant-derived native sets using exact IDs in state.json. Do not repeat full Ant discovery. Source snapshots are still in ant-Family.json and the compressed payload in v4-base.html.

The v5 entrypoint retains the original pilot repair/check/config manager and replaces the already-completed v4 expansion engine with a bounded continuation workflow. The v4 engine is preserved in v4-base.ts and the immutable hosted release c52ced68566de3a245c5e4997c2124a6b669df40. The source snapshot remains available; no baseline library was rewritten.

## Scope

- Default/hover/focus/disabled coverage for InputNumber, Slider, Rate, Upload, Segmented, Tag and Collapse. InputNumber now exposes named Preset and State axes. Each preserved sizing/addon/content preset has all four states; redundant Active/Disabled axes are removed. Other six controls expand their selected presets to four states. Each set remains under 30 variants.
- Replace generic Text N property names with readable role names while preserving property suffix IDs and default text.
- Calendar Day: 10 native states. Calendar Panel: single/range × default/error/disabled. DatePicker: single/range × default/error/disabled × open/closed. Reuses wired Input and Button. The nested input exposes Value/Label properties.
- DatePicker prototype supports open/close. The month grids, selected date and selected range are November/December 2026 visual specimens. Month-navigation arrows and selecting an arbitrary date do not execute a runtime date engine. Do not claim React integration or calendar validation has been implemented.
- A separate review board displays control states and calendar/date-picker samples; the main catalog adds these three helper/component families.

## Safeguards and checks

Individual variant clones restore native property references explicitly. Existing variants and values are retained. New variants are skipped on rerun; unmanaged partial sets block automatic replacement. Native QA uses disposable instances and removes them in finally blocks. It checks representative public text properties, all Day labels, 42/84-day panel grids, all DatePicker Values, and expected prototype actions. Disabled wrappers have no open action. The original 20-set/198-variant baseline inventory guard runs before and after.

The hosted compiler has a DOM Navigation collision at the legacy Reaction boundary; the action payload is checked against official Plugin API typings and uses the supported actions array. A failed first native pass created the complete state/calendar masters before encountering deprecated action field validation. The continuation resumes those same masters in place.

Build with python3 scripts/build-figma-states-hosted.py. Native IDs and final QA counts will be in v5-state.json. This remains a draft pending design acceptance, accessibility review and production code parity.
