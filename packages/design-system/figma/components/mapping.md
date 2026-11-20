# Airdata Design System — Code to Figma Component Mapping Directory

This document provides a concise, authoritative human-readable mapping between production component code APIs and future Figma component sets.

**Source of Truth:** Code + Tokens (`packages/design-system/src/components/` & `src/tokens/`)  
**Sync Status:** Phase 04B Component Mapping Synchronized  
**Fingerprint:** `e6fd51fa59cbeab06c21f2c390840a9b86a82bfaed84759a00902fe03e8f4b77`  
**Total Mapped Components:** 23  
**Total Component Token Bindings:** 687  
**Total Seed Icons:** 27  

---

## 1. Component Set Strategies & Classification

| Category | Component | Component Set Strategy | Primary Properties | Layer & Style Bindings |
|---|---|---|---|---|
| **Action** | **Button** | Variant Component Set | Variant (5), Size (3), State (5), Loading, Disabled, FullWidth | `Effect / Elevation / 0`, `Typography / Label / *` |
| **Action** | **IconButton** | Variant Component Set | Variant (5), Size (3), State (5), Loading, Disabled, Icon Swap | `Effect / Elevation / 0`, No visible text |
| **Form Controls** | **Input** | Structural Composition | Size (3), State (5), Validation (2), Label, Helper, Error, Value | `Effect / Elevation / 0`, `Typography / Label / Md`, `Body / Md` |
| **Form Controls** | **Textarea** | Structural Composition | Size (3), Resize (4), State (5), Validation (2), Label, Helper | `Effect / Elevation / 0`, `Typography / Label / Md`, `Body / Md` |
| **Form Controls** | **Checkbox** | Variant Component Set | Size (3), Checked, Indeterminate, State (4), Invalid, Label | `Effect / Elevation / 0`, `Typography / Label / Md` |
| **Form Controls** | **Radio** | Variant Component Set | Size (3), Selected, State (4), Disabled, Label, Helper | `Effect / Elevation / 0`, `Typography / Label / Md` |
| **Form Controls** | **Switch** | Variant Component Set | Size (3), On, State (4), Disabled, Invalid, Label, Helper | `Effect / Elevation / 0`, `Typography / Label / Md` |
| **Form Controls** | **Select** | Structural Composition | Size (3), State (4), Validation (2), Disabled, Value, Label | `Effect / Elevation / 0`, Native select notice |
| **Form Controls** | **Combobox** | Structural Composition | Size (3), PopupState (3), Validation (2), Input, Popup, Option | `Effect / Elevation / 2` (Popup), W3C ARIA Combobox |
| **Feedback** | **Badge** | Variant Component Set | Variant (6), Appearance (3), Size (2), Label, Icon | `Effect / Elevation / 0`, `Typography / Label / Sm|Md` |
| **Feedback** | **Alert** | Structural Composition | Variant (4), Title, Description, Icon, Action Slot | `Effect / Elevation / 0`, `Typography / Heading / Sm`, `Body / Sm` |
| **Feedback** | **Spinner** | Variant Component Set | Size (3), HasLabel, LabelText | `Typography / Caption`, Live region `role="status"` |
| **Feedback** | **Progress** | Variant Component Set | Size (3), Variant (4), Value, ShowValue, Label | `Typography / Label / Sm`, `role="progressbar"` |
| **Navigation** | **Breadcrumb** | Structural Composition | ItemType (2), ItemLabel, Icon, Separator Swap | `Typography / Body / Sm`, `aria-current="page"` |
| **Navigation** | **Tabs** | Structural Composition | Size (3), Orientation (2), ItemState (4), Selected, Disabled | `Typography / Label / Sm|Md|Lg`, W3C Tab Pattern |
| **Navigation** | **Pagination** | Structural Composition | ItemType (5), ItemState (4), Disabled, PageNumber | `Typography / Label / Md`, Bounded bar architecture |
| **Overlays** | **Tooltip** | Structural Composition | Side (4), Align (3), Open, ContentText | `Effect / Elevation / 2`, `Typography / Caption` |
| **Overlays** | **Popover** | Structural Composition | Side (4), Align (3), Open, ContentSlot | `Effect / Elevation / 2`, Generic floating container |
| **Overlays** | **Menu** | Structural Composition | ItemType (3), ItemState (4), Destructive, Disabled, Shortcut | `Effect / Elevation / 2`, `Typography / Body / Sm` |
| **Overlays** | **Dialog** | Structural Composition | Open, HasHeader, Title, Description, Footer, Close | `Effect / Elevation / 3`, Focus trap & Escape dismiss |
| **Data Display** | **Table** | Structural Composition | Size (3), Density (2), Striped, Hoverable, StickyHeader, Sortable | `Effect / Elevation / 0|1`, `Typography / Label / Md` |
| **Data Display** | **DataTable** | Structural Composition | Size (3), Density (2), Striped, Selectable, Loading, Empty, Paging | Structural blocks composition (No Cartesian matrix) |
| **Iconography** | **Icon** | Variant Component Set | Size (5), Tone (7), Accent (Signature Only), 27 Seed Glyphs | Dual-tone green signature accent enforcement |

---

## 2. Iconography System Mapping (27 Seed Icons)

| Category | Icon Name | Component Export | Allows Signature Accent | Figma Component Name |
|---|---|---|---|---|
| **Mono** | Home | `HomeIcon` | No (Forbidden) | `Icon / Home` |
| **Mono** | Search | `SearchIcon` | No (Forbidden) | `Icon / Search` |
| **Mono** | User | `UserIcon` | No (Forbidden) | `Icon / User` |
| **Mono** | Settings | `SettingsIcon` | No (Forbidden) | `Icon / Settings` |
| **Mono** | Calendar | `CalendarIcon` | No (Forbidden) | `Icon / Calendar` |
| **Mono** | Bell | `BellIcon` | No (Forbidden) | `Icon / Bell` |
| **Mono** | Download | `DownloadIcon` | No (Forbidden) | `Icon / Download` |
| **Mono** | Upload | `UploadIcon` | No (Forbidden) | `Icon / Upload` |
| **Mono** | Edit | `EditIcon` | No (Forbidden) | `Icon / Edit` |
| **Mono** | Delete | `DeleteIcon` | No (Forbidden) | `Icon / Delete` |
| **Mono** | Check | `CheckIcon` | No (Forbidden) | `Icon / Check` |
| **Mono** | Close | `CloseIcon` | No (Forbidden) | `Icon / Close` |
| **Mono** | ChevronDown | `ChevronDownIcon` | No (Forbidden) | `Icon / ChevronDown` |
| **Mono** | MoreHorizontal | `MoreHorizontalIcon` | No (Forbidden) | `Icon / MoreHorizontal` |
| **Signature** | **Aircraft** | `AircraftIcon` | **Yes (Permitted)** | `Icon / Aircraft` |
| **Signature** | **Airport** | `AirportIcon` | **Yes (Permitted)** | `Icon / Airport` |
| **Signature** | **Route** | `RouteIcon` | **Yes (Permitted)** | `Icon / Route` |
| **Signature** | **Map** | `MapIcon` | **Yes (Permitted)** | `Icon / Map` |
| **Signature** | **Radar** | `RadarIcon` | **Yes (Permitted)** | `Icon / Radar` |
| **Signature** | **FlightAnalytics** | `FlightAnalyticsIcon` | **Yes (Permitted)** | `Icon / FlightAnalytics` |
| **Status** | Warning | `WarningIcon` | No (Forbidden) | `Icon / Warning` |
| **Status** | Info | `InfoIcon` | No (Forbidden) | `Icon / Info` |
| **Status** | Success | `SuccessIcon` | No (Forbidden) | `Icon / Success` |
| **Status** | Error | `ErrorIcon` | No (Forbidden) | `Icon / Error` |
| **Sort Target** | SortNeutral | `SortNeutralIcon` | No (Forbidden) | `Icon / SortNeutral` |
| **Sort Target** | SortAscending | `SortAscendingIcon` | No (Forbidden) | `Icon / SortAscending` |
| **Sort Target** | SortDescending | `SortDescendingIcon` | No (Forbidden) | `Icon / SortDescending` |

---

## 3. Sample Component Token Bindings (from 687 Total)

| Component Token | Figma Variable Alias | Resolved Value | Figma Layer Target |
|---|---|---|---|
| `component.button.primary.background.default` | `Semantic / Color / Action / Primary / Default` | `#16610E` | Container Fill |
| `component.button.primary.background.hover` | `Semantic / Color / Action / Primary / Hover` | `#10470A` | Container Fill |
| `component.button.primary.text-color.default` | `Semantic / Color / Text / On Brand` | `#FFFFFF` | Text / Foreground Fill |
| `component.input.border-color.default` | `Semantic / Color / Border / Control` | `#64748B` | Border Stroke |
| `component.input.border-color.hover` | `Semantic / Color / Border / Control Hover` | `#475569` | Border Stroke |
| `component.input.border-color.focus` | `Semantic / Color / Border / Focus` | `#16610E` | Border Stroke |
| `component.icon.color.brand` | `Theme / Brand / Primary` | `#16610E` | Icon Vector Fill |
| `component.dialog.elevation` | `Effect / Elevation / 3` | Multi-layer Drop Shadow | Dialog Container |
| `component.popover.elevation` | `Effect / Elevation / 2` | Multi-layer Drop Shadow | Popover Floating Surface |

---

## 4. Typography Binding Roles (13 Locked Text Styles)

All component text roles map strictly to the 13 locked Phase 04A text styles:

- **Button sm / Badge sm / Tab sm:** `Typography / Label / Sm` (12px / Medium)
- **Button md / Checkbox / Radio / Switch / Select / Table Head:** `Typography / Label / Md` (14px / Medium)
- **Button lg / Tab lg:** `Typography / Label / Lg` (16px / Medium)
- **Input Text / Textarea Text / Combobox Options:** `Typography / Body / Md` (16px / Regular)
- **Table Cell / Breadcrumb / Menu Item / Popover:** `Typography / Body / Sm` (14px / Regular)
- **Helper Text / Error Messages / Tooltip / Code:** `Typography / Caption` (12px / Regular) & `Typography / Code` (14px / Airdata UI)
- **Alert Title:** `Typography / Heading / Sm` (16px / Semibold)
- **Dialog Title:** `Typography / Heading / Lg` (24px / Semibold)
