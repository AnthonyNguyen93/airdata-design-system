# Airdata latest checkpoint — v5

> Checkpoint lịch sử của quá trình xây thư viện Figma v5. Xem [tài liệu bàn giao hiện hành](handoff/README.md) để lấy gói React, font Airdata UI và hướng dẫn theo vai trò.

**43 component/helper families / 447 variants.** Includes complete states for seven control families and a native single/range Calendar and DatePicker library. The original 20-set / 198-variant baseline remains preserved. Native QA 81/81 passed; design acceptance is pending.

Use the hosted Airdata · Library Builder in the existing Figma file:
https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ?node-id=4103-7098&try-tool-resource-content-id=58a39ca2-f4b9-4fe4-a952-1625a65914cd&try-tool-resource-type=gen_tool

The root standalone manifest is a legacy pilot runner. It does not run the current 43-family workflow. The current code/UI and v4 base are in source/packages/design-system/figma/expansion; see v5-README.md, v5-state.json, v5-audit.json and state.json. The old v4 construction engine is retained for provenance. Current actions continue from exact existing native IDs, preserving designer content.

The source Ant snapshot is cached; do not repeat a full source inventory. New date panels are November/December 2026 design specimens. Prototypes open/close the panel; arbitrary day selection, month navigation, runtime parsing/validation and React/Code Connect parity are not implemented or certified by this checkpoint.

Next pass: compose booking/accounting screens using these native instances and obtain design acceptance. No merge, publishing or FINAL LOCK has been performed.
