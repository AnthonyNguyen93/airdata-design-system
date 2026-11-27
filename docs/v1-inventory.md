# Airdata Design System — v1 Inventory & Verification

This document records the original v1 inventory and the bridge checks performed at that milestone. For the current package scope, Figma pages, and team rollout steps, see the [current release documentation](../handoff/README.md).

- **Document Version:** `1.0.0`
- **Date:** 2026-11-13
- **Git Branch:** `integrate/figma-local-bridge`
- **Target Figma File:** `MMpjP9AnveDuv43uqRxMsQ` (`Airdata DS — 06B.2C Spike Test`)
- **Figma Local Bridge Daemon:** `http://localhost:3846` (Build Badge: `20261110.1530-r6-deep-audit`)
- **Figma Desktop Plugin State:** Currently active and paired via loopback (`clientType: figma-desktop-plugin`)

---

## 1. Executive Summary

This document represents the definitive v1 delivery and handoff of the **Airdata Design System** for product designers and frontend engineers. All design system foundations, component sets, and screen compositions documented herein have been audited directly on live Figma canvas via the Airdata Figma Local Bridge.

The system delivers:
- **63 Physical Component Sets** across 4 canvas pages containing **545 individual variants**.
- **42 Deduplicated Functional Component Families** covering all required enterprise aviation workflow patterns.
- **100% Native Deep Audit Coverage** (213/213 variants in Expansion v1) with 99.8% semantic token binding and 100% typography style binding.
- **4 Live Canvas Production Screens** (300 total instances) across 1440px and 1024px desktop viewports with 0 broken component instances and 0 layout errors.
- **20 Visual Component Preview Artifacts** exported and verified.

---

## 2. Master Catalog & Inventory Reconciliation

To ensure zero discrepancy between canvas nodes, engineering exports, and designer tooling, the system maintains strict mathematical reconciliation across all component sets:

### 2.1 The Four Concrete Count Dimensions

```
+-----------------------------------------------------------------------------------+
| Total Physical Component Sets on Canvas: 63 sets (545 variants)                   |
+-----------------------------------------+-----------------------------------------+
| [A] Standalone Product Sets: 44 sets    | [B] Helper & Glyph Sets: 19 sets        |
|     (469 physical variants)             |     (76 physical variants)              |
|                                         |                                         |
|  - Page 0:1 (Baseline): 20 sets (198v)  |  - Pilot Glyphs: 12 sets (36v)          |
|  - Page 4034:84 (Pilot): 3 sets (46v)   |  - Pilot Structural: 4 sets (21v)       |
|  - Page 4103:3162 (Dates): 1 set (12v)  |  - Pilot Legacy DatePicker: 1 set (3v)  |
|  - Page 4085:9840 (Exp): 20 sets (213v) |  - Calendar Helpers: 2 sets (16v)       |
+-----------------------------------------+-----------------------------------------+
| [C] Deduplicated Functional Families: 42 families                                |
|     (44 standalone product sets - 2 duplicate versions of Input & Checkbox)       |
+-----------------------------------------------------------------------------------+
```

1. **Physical Component Sets (63 sets, 545 variants)**: Every `COMPONENT_SET` node existing on any page of the Figma canvas.
2. **Standalone Product Component Sets (44 sets, 469 variants)**: Physical sets representing complete, consumable UI components. *Note: Contains both the baseline and pilot wired versions of Input and Checkbox.*
3. **Deduplicated Functional Product Families (42 families)**: Unique conceptual components for application designers. Deduplication treats Baseline Input + Pilot Input as 1 functional family, and Baseline Checkbox + Pilot Checkbox as 1 functional family ($44 - 2 = 42$).
4. **Helper, Glyph & Legacy Prototype Sets (19 sets, 76 variants)**: Auxiliary subcomponents, vector icon glyphs, and preserved historical prototypes.

### 2.2 Distribution by Canvas Page

| Canvas Page | Page ID | Physical Sets | Physical Variants | Product Sets (Variants) | Helpers & Glyphs (Variants) | Verification Source |
|---|---|:---:|:---:|:---:|:---:|---|
| **Page 1 (Baseline)** | `0:1` | 20 | 198 | 20 (198v) | 0 (0v) | Native Bridge Live Read (`Page 0:1`) |
| **Pilot / Airdata Evolution** | `4034:84` | 20 | 106 | 3 (46v) | 17 (60v) | Native Bridge Live Read (`Page 4034:84`) |
| **Airdata / States & DatePicker** | `4103:3162` | 3 | 28 | 1 (12v) | 2 (16v) | Native Bridge Live Read (`Page 4103:3162`) |
| **Airdata / Expansion v1** | `4085:9840` | 20 | 213 | 20 (213v) | 0 (0v) | Native Bridge 4-Batch Deep Audit |
| **Total Canvas Inventory** | — | **63** | **545** | **44 (469v)** | **19 (76v)** | **100% Native Live Verified** |

### 2.3 Evolution Components & Legacy Node Policy

Certain core controls evolved between the initial baseline and pilot iterations to support rich data wiring. Both versions remain on canvas to ensure non-destructive continuity:

1. **Input**:
   - **Recommended Master**: `Pilot / Input (wired)` ([`4075:2462`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4075-2462), 16 variants on `4034:84`). Features `Content=value` and `Content=placeholder` state switches with bound text layers.
   - **Legacy Master**: `Input` ([`1:657`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-657), 8 variants on `0:1`). Marked **`[Legacy Baseline]`**. Must **NOT** be renamed or deleted.
2. **Checkbox**:
   - **Recommended Master**: `Pilot / Checkbox (wired)` ([`4072:1973`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4072-1973), 12 variants on `4034:84`). Directly wires boolean `Checked` and `Indeterminate` props to visible vector marks.
   - **Legacy Master**: `Checkbox` ([`1:840`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-840), 12 variants on `0:1`). Marked **`[Legacy Baseline]`**. Must **NOT** be renamed or deleted.
3. **DataTable**:
   - **Recommended Master**: `Pilot / DataTable` ([`4045:2249`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-2249), 18 variants on `4034:84`). Composed of modular `Pilot / Cell` (`4042:814`) and `Pilot / Row` (`4045:966`). Supports `compact` and `comfortable` density.
4. **DatePicker**:
   - **Recommended Master**: `Airdata / DatePicker` ([`4103:5307`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4103-5307), 12 variants on `4103:3162`). Complete date and range picker with embedded calendar panels.
   - **Legacy Master**: `Pilot / DatePicker` ([`4045:2265`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-2265), 3 variants on `4034:84`). Marked **`[Legacy Prototype]`**. Must **NOT** be renamed or deleted.

---

## 3. Quick Reference Directory of 42 Functional Families

| # | Family | Recommended Master Component | Figma Node ID & Canvas Link | Page | Variants | Key Properties / Sizes / States | Status |
|---|---|---|---|---|:---:|---|---|
| 1 | **Button** | `Button` | [`1:548`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-548) | `0:1` | 15 | `Variant` (5), `Size` (`sm`, `md`, `lg`), `Disabled`, `Loading` | Canonical Baseline |
| 2 | **IconButton** | `IconButton` | [`1:624`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-624) | `0:1` | 15 | `Variant` (5), `Size` (`sm`, `md`, `lg`), `Disabled`, `Loading` | Canonical Baseline |
| 3 | **Input** | `Pilot / Input (wired)` | [`4075:2462`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4075-2462) | `4034:84` | 16 | `Size` (3), `State` (4), `Validation` (2), `Content` (`value`, `placeholder`) | **RECOMMENDED (Wired)** |
| 4 | **Textarea** | `Textarea` | [`1:694`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-694) | `0:1` | 9 | `Size` (3), `Resize` (3), `State` (3), `Validation` (2) | Canonical Baseline |
| 5 | **Badge** | `Badge` | [`1:803`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-803) | `0:1` | 36 | `Variant` (6), `Appearance` (`subtle`, `solid`), `Size` (`sm`, `md`) | Canonical Baseline |
| 6 | **Checkbox** | `Pilot / Checkbox (wired)` | [`4072:1973`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4072-1973) | `4034:84` | 12 | `Size` (3), `State` (4), `Checked`, `Indeterminate` (wired vectors) | **RECOMMENDED (Wired)** |
| 7 | **Radio** | `Radio` | [`1:889`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-889) | `0:1` | 12 | `Size` (3), `State` (4), `Selected`, `Disabled` | Canonical Baseline |
| 8 | **Switch** | `Switch` | [`1:938`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-938) | `0:1` | 12 | `Size` (3), `State` (4), `On`, `Disabled`, `Invalid` | Canonical Baseline |
| 9 | **Select** | `Select` | [`9:103`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-103) | `0:1` | 8 | `Size` (3), `State` (4), `Validation` (2), `Required` | Canonical Baseline |
| 10 | **Combobox** | `Combobox` | [`9:240`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-240) | `0:1` | 10 | `Size` (3), `PopupState` (`closed`, `open`), `Validation` (2) | Canonical Baseline |
| 11 | **Alert** | `Alert` | [`9:277`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-277) | `0:1` | 4 | `Variant` (`info`, `success`, `warning`, `danger`), `HasIcon` | Canonical Baseline |
| 12 | **Spinner** | `Spinner` | [`9:296`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-296) | `0:1` | 3 | `Size` (`sm`, `md`, `lg`), `LabelText`, `HasLabel` | Canonical Baseline |
| 13 | **Progress** | `Progress` | [`9:369`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-369) | `0:1` | 12 | `Variant` (4), `Size` (`sm`, `md`, `lg`), `LabelText` | Canonical Baseline |
| 14 | **Breadcrumb** | `Breadcrumb` | [`2004:87`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-87) | `0:1` | 6 | `ItemType` (`link`, `current`), `HasIcon`, `HasSeparator` | Canonical Baseline |
| 15 | **Tabs** | `Tabs` | [`2004:100`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-100) | `0:1` | 5 | `Size` (`sm`, `md`), `Orientation` (`h`, `v`), `ItemState` (3) | Canonical Baseline |
| 16 | **Pagination** | `Pagination` | [`2004:121`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-121) | `0:1` | 7 | `ItemType` (5), `ItemState` (`default`, `current`, `disabled`) | Canonical Baseline |
| 17 | **Tooltip** | `Tooltip` | [`2004:138`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-138) | `0:1` | 4 | `Side` (4), `Align` (3), `Content` | Canonical Baseline |
| 18 | **Popover** | `Popover` | [`2004:151`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-151) | `0:1` | 4 | `Side` (4), `Align` (3), `Title`, `Content`, `HasClose` | Canonical Baseline |
| 19 | **Menu** | `Menu` | [`2004:196`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-196) | `0:1` | 8 | `ItemType` (3), `ItemState` (4), `Destructive`, `Shortcut` | Canonical Baseline |
| 20 | **Dialog** | `Dialog` | [`2004:261`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-261) | `0:1` | 8 | `HasHeader`, `HasDescription`, `HasFooter`, `Title`, `Confirm` | Canonical Baseline |
| 21 | **DataTable** | `Pilot / DataTable` | [`4045:2249`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-2249) | `4034:84` | 18 | `Density` (`compact`, `comfortable`), Sort, Selection, Zebra | **RECOMMENDED (Pilot)** |
| 22 | **DatePicker** | `Airdata / DatePicker` | [`4103:5307`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4103-5307) | `4103:3162` | 12 | Single & Range modes, Calendar Panel dropdown | **RECOMMENDED (Evolution)** |
| 23 | **Avatar** | `Avatar` | [`4085:9910`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-9910) | `4085:9840` | 6 | `Size` (3), `Type` (`icon`, `initials`, `image`), `Shape` (2) | Expansion v1 Verified |
| 24 | **Card** | `Card` | [`4085:10005`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10005) | `4085:9840` | 6 | `Size` (`sm`, `md`), `Bordered`, `Head`, `Cover`, `Actions` | Expansion v1 Verified |
| 25 | **Collapse** | `Collapse` | [`4085:10231`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10231) | `4085:9840` | 24 | `Item Count` (1–7), `Borderless`, `State` (3), `Panel title` | Expansion v1 Verified |
| 26 | **Descriptions** | `Descriptions` | [`4085:10398`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10398) | `4085:9840` | 2 | `Layout` (`h`, `v`), `Size` (`sm`, `md`), `Bordered`, `Title` | Expansion v1 Verified |
| 27 | **Divider** | `Divider` | [`4085:10431`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10431) | `4085:9840` | 6 | `Type` (`h`, `v`), `Dashed`, `Title`, `Orientation` (3) | Expansion v1 Verified |
| 28 | **Drawer** | `Drawer` | [`4085:10460`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10460) | `4085:9840` | 2 | `Placement` (`right`, `bottom`), `Title`, `Confirm`, `Cancel` | Expansion v1 Verified |
| 29 | **Empty** | `Empty` | [`4085:10475`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10475) | `4085:9840` | 1 | `Variant` (`simple`), `Message` | Expansion v1 Verified |
| 30 | **InputNumber** | `InputNumber` | [`4085:10587`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10587) | `4085:9840` | 24 | `Preset` (`basic`, `addon`, `prefix`), `State` (4), `Value` | Expansion v1 Verified |
| 31 | **List** | `List` | [`4085:10729`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10729) | `4085:9840` | 6 | `Size` (`sm`, `md`, `lg`), `Header`, `Footer`, `Load More` | Expansion v1 Verified |
| 32 | **Notification** | `Notification` | [`4085:10767`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10767) | `4085:9840` | 2 | `Icon` (`info`, `success`), `Title`, `Description`, `Action` | Expansion v1 Verified |
| 33 | **Rate** | `Rate` | [`4085:10876`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10876) | `4085:9840` | 24 | `Items` (1–5), `Rating` (1–5), `Custom Icon`, `State` (3) | Expansion v1 Verified |
| 34 | **Result** | `Result` | [`4085:10956`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10956) | `4085:9840` | 6 | `Status` (`success`, `error`, `info`, `warning`, `404`, `500`) | Expansion v1 Verified |
| 35 | **Segmented** | `Segmented` | [`4085:11074`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11074) | `4085:9840` | 24 | `Size` (`sm`, `md`, `lg`), `Icon`, `State` (3), Range options | Expansion v1 Verified |
| 36 | **Skeleton** | `Skeleton` | [`4085:11101`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11101) | `4085:9840` | 1 | `Variant` (`card-list`) | Expansion v1 Verified |
| 37 | **Slider** | `Slider` | [`4085:11223`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11223) | `4085:9840` | 24 | `Range`, `Icon`, `Marks` (0, 8, 16, 24), `State` (4) | Expansion v1 Verified |
| 38 | **Statistic** | `Statistic` | [`4085:11309`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11309) | `4085:9840` | 6 | `Trend` (up/down), `Button`, `Prefix`, `Suffix`, Title, Value | Expansion v1 Verified |
| 39 | **Steps** | `Steps` | [`4085:11552`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11552) | `4085:9840` | 6 | `Item Count` (3–5), `Direction` (`h`, `v`), `Size` (`sm`, `md`) | Expansion v1 Verified |
| 40 | **Tag** | `Tag` | [`4085:11581`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11581) | `4085:9840` | 24 | `Color` (`magenta`, `volcano`, `red`, `orange`, `gold`, `lime` — 6 colors, zero neutral), `Icon` (2), `State` (`default`, `hover`, `focus`, `disabled`) | Expansion v1 Verified |
| 41 | **Timeline** | `Timeline` | [`4085:11680`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11680) | `4085:9840` | 3 | `Mode` (`left`, `alternate`, `right`), event labels | Expansion v1 Verified |
| 42 | **Upload** | `Upload` | [`4085:11741`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11741) | `4085:9840` | 16 | `Type` (`file`, `picture`), `Uploaded` (`false`, `true`), `State` (`default`, `hover`, `focus`, `disabled`) | Expansion v1 Verified |

---

## 4. Native Verified Scope vs. Unverified Scope

Engineering and design leads must clearly distinguish between capabilities verified by automated bridge execution on live Figma canvas versus areas subject to future cycles:

### 4.1 Native Verified Scope (Completed via Live Desktop Bridge)

- **Canvas Architecture & Node Integrity**:
  - All 63 component sets (545 variants) loaded and verified via official Figma Plugin API.
  - 100% variant deep inspection (213/213) across Expansion v1.
- **Token & Style Binding Coverage**:
  - **Fills & Strokes**: 2,607 of 2,612 audited paint layers (99.8%) bound to official variable tokens in `DS / Semantic` or `DS / Primitives`.
  - **Typography**: 651 of 651 text layers (100.0%) bound to official Segoe UI text styles in the document namespace (including the 13 Foundation styles and active Expansion styles such as `Typography / Expansion / 24 / Regular`). Zero unlinked inline typography.
  - **Subcomponent Linkages**: 5 of 5 nested instances resolved cleanly via `getMainComponentAsync()`.
- **Screen Composition & Layout Geometry**:
  - 4 production screens on Page `4131:6706` verified at 1440px and 1024px resolutions:
    1. Flight Booking & Ticketing Management / 1440 ([`4131:6707`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4131-6707), 75 instances)
    2. Flight Booking & Ticketing Management / 1024 ([`4131:7021`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4131-7021), 75 instances)
    3. Invoicing & Flight Accounting / 1440 ([`4131:7335`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4131-7335), 75 instances)
    4. Invoicing & Flight Accounting / 1024 ([`4131:7675`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4131-7675), 75 instances)
  - Zero broken instances (`status: 'unresolved' = 0`). Zero auto-layout overflow errors.
- **Visual Evidence Inspection**:
  - 20 preview PNGs exported directly from Figma canvas to `packages/design-system/figma/screens/native-validation/expansion-previews/` and confirmed visually.

### 4.2 Unverified Scope & Production Boundaries

The following areas are intentionally out of scope for v1 and remain pending in subsequent project phases:
1. **Interactive Figma Prototyping**: Component sets provide visual states; prototype wire connections (transitions, micro-interactions, modal pop-ups) must be configured in prototype mode.
2. **Formal Accessibility Certification**: Token palettes are mathematically designed for WCAG 2.1 AA contrast compliance (> 4.5:1 text, > 3.0:1 UI components). However, full system assistive technology certification (screen readers, speech input) requires live web runtime audit.
3. **React Code Parity for Expansion Components**: The core `@airdata/design-system` package currently exports the 23 baseline components and 27 icons. Expansion components (sets 24–42) currently reside in Figma; React implementations are scheduled for subsequent sprint milestones.
4. **Mobile Responsive Layouts**: Compositions are desktop-first (1440px / 1024px). Mobile breakpoints (< 768px) require distinct designer layout compositions.

---

## 5. Workflow Starter Guide (Bridge & Plugin Operation)

When resuming or starting a new work session, follow this step-by-step procedure to establish bridge communication and dispatch commands:

```
+-------------------------------------------------------------------------------+
|                           SESSION WORKFLOW OVERVIEW                           |
|                                                                               |
|  1. Check Status  -->  2. Start Server  -->  3. Verify Heartbeat  --> 4. Work |
|     (GET /api/status)     (if not running)     (pluginConnected: true)   (CLI)|
+-------------------------------------------------------------------------------+
```

### Step 1: Check Bridge Server Health
Verify whether the local bridge server is already running on port 3846:
```powershell
node -e "
const http = require('http');
http.get('http://localhost:3846/api/status', res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => console.log('STATUS:', res.statusCode, JSON.parse(data)));
}).on('error', err => console.log('BRIDGE NOT RUNNING:', err.message));
"
```

### Step 2: Start Bridge Server Daemon (If Stopped)
If the server is not running, launch it from the repository root:
```powershell
node packages/design-system/scripts/figma-bridge-server.js
```
The server will bind to loopback port `3846` and output the token fingerprint (`sha256:d3a9e72b...`).

### Step 3: Verify Plugin Heartbeat & Pairing
Look at the response from `GET /api/status`. Ensure:
- `pluginConnected`: `true`
- `lastHeartbeat`: Recent timestamp (updated every 15–30 seconds)
- `pluginBuild`: `20261110.1530-r6-deep-audit`

> [!TIP]
> **Take Advantage of Currently Open Plugin**: The Figma Desktop plugin is already open and heartbeating. **Do NOT rebuild or modify runner bundle files** (`packages/design-system/figma/integrated-runner/code.js`, `ui.html`, `manifest.json`), as doing so would require the designer to manually close and reload the plugin window in Figma.

### Step 4: Dispatch Native Jobs via Bridge
When dispatching automated jobs, send requests to `http://localhost:3846/api/jobs` using the session token stored in `packages/design-system/figma/.bridge-session.json`:
```powershell
node -e "
const fs = require('fs');
const http = require('http');
const session = JSON.parse(fs.readFileSync('./packages/design-system/figma/.bridge-session.json', 'utf8'));

const req = http.request({
  hostname: 'localhost',
  port: 3846,
  path: '/api/jobs',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Airdata-Token': session.token
  }
}, res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => console.log('JOB DISPATCHED:', data));
});
req.write(JSON.stringify({ action: 'CHECK_STATUS' }));
req.end();
"
```

---

## 6. Technical Backlog & Quality Commitments

### 6.1 Avatar 5 Raw `#FFFFFF` Paints on Layer `Glyph`
- **Location**: Nodes `I4091:13778;4038:116`, `I4091:13784;4038:116`, `I4091:13807;4038:116`, `I4091:13789;4038:116`, `I4091:13794;4038:116`.
- **Finding**: 5 variants in `Avatar` (`4085:9910`) use unlinked hex `#FFFFFF` fills on layer `Glyph` as an icon fallback.
- **Action Plan**: Before binding to a semantic token (e.g. `Semantic / Color / Text / Inverse` or `Primitive / Color / White`), measure the exact luminance contrast ratio ($L_1 / L_2$) against the background fill of each specific avatar variant under WCAG 2.1 SC 1.4.11 (3:1 for non-text graphics) or SC 1.4.3 (4.5:1 / 7:1 for text/initials).
- **Rule**: Do not patch master components on canvas without prior contrast evaluation and token sign-off.

### 6.2 Inviolable Baseline & Governance Commitments
- **Baseline Protection**: Page 1 (`0:1`, 20 sets, 198 variants) is strictly protected; no master modifications or structural overrides.
- **No Node Renaming or Deletion**: Legacy nodes (`Pilot / DatePicker` `4045:2265`, baseline `Input` `1:657`, baseline `Checkbox` `1:840`) are preserved permanently on canvas.
- **Strict Repository Boundaries**:
  - Never merge to `main`.
  - Never publish to corporate Team Library.
  - Never apply `FINAL LOCK`.
