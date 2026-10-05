# Airdata Design System — Code to Figma Mapping Directory

This document provides a human-readable bridge between the authoritative code design tokens and their corresponding Figma variables and styles.

**Source of Truth:** Code Design Tokens (`packages/design-system/src/tokens/`)  
**Sync Status:** Phase 04A Foundations Synchronized  
**Fingerprint:** `864fc7e1057aaeb427a23187515b366df77284788ce015a80897c4de0642a6b4`

---

## 1. Variable Collections & Modes Architecture

| Collection | Mode(s) | Status | Purpose |
|---|---|---|---|
| **DS / Primitives** | `Value` | Stable | Raw color scales, dimensions, borders, and radius steps |
| **DS / Brand** | `Airdata` | Stable | Official Airdata corporate identity roles (`#16610E`) |
| **DS / Semantic** | `Light` / `Dark (Provisional)` | Light: Stable<br>Dark: Provisional | Contextual UI purpose (text, surface, border, action, feedback) |

---

## 2. Brand Identity & Alias Contract

| Code Token | Figma Variable Name | Collection | Raw Alias Reference | Resolved Value |
|---|---|---|---|---|
| `theme.brand.primary` | `Brand / Primary` | DS / Brand | `{brand.airdata.green}` | `#16610E` (AAA 7.64:1 on white) |
| `theme.brand.primaryHover` | `Brand / Primary Hover` | DS / Brand | `{brand.airdata.green-800}` | `#10470A` |
| `theme.brand.primaryActive` | `Brand / Primary Active` | DS / Brand | `{brand.airdata.green-900}` | `#0A2E06` |
| `theme.brand.primarySubtle` | `Brand / Primary Subtle` | DS / Brand | `{brand.airdata.green-50}` | `#E8F5E5` |
| `theme.brand.primaryBorder` | `Brand / Primary Border` | DS / Brand | `{brand.airdata.green-300}` | `#77C265` |
| `theme.brand.onPrimary` | `Brand / On Primary` | DS / Brand | `{color.neutral.0}` | `#FFFFFF` |
| `theme.brand.focus` | `Brand / Focus` | DS / Brand | `{brand.airdata.green}` | `#16610E` |

---

## 3. Key Semantic Color Roles (Light vs Dark Provisional)

| Code Token | Figma Variable Name | Light Alias / Value | Dark (Provisional) Alias / Value |
|---|---|---|---|
| `color.text.primary` | `Semantic / Color / Text / Primary` | `Primitive / Color / Neutral / 900` (`#0F172A`) | `Primitive / Color / Neutral / 50` (`#F8FAFC`) |
| `color.text.secondary` | `Semantic / Color / Text / Secondary` | `Primitive / Color / Neutral / 600` (`#475569`) | `Primitive / Color / Neutral / 400` (`#94A3B8`) |
| `color.text.tertiary` | `Semantic / Color / Text / Tertiary` | `Primitive / Color / Neutral / 500` (`#64748B`) | `Primitive / Color / Neutral / 500` (`#64748B`) |
| `color.text.brand` | `Semantic / Color / Text / Brand` | `Brand / Primary` (`#16610E`) | `Brand / Primary` (`#16610E`) |
| `color.background.canvas` | `Semantic / Color / Background / Canvas` | `Primitive / Color / Neutral / 50` (`#F8FAFC`) | `Primitive / Color / Neutral / 950` (`#020617`) |
| `color.surface.default` | `Semantic / Color / Surface / Default` | `Primitive / Color / Neutral / 0` (`#FFFFFF`) | `Primitive / Color / Neutral / 900` (`#0F172A`) |
| `color.surface.brandSubtle` | `Semantic / Color / Surface / Brand Subtle` | `Brand / Primary Subtle` (`#E8F5E5`) | `Primitive / Color / Neutral / 800` (`#1E293B`) |
| `color.border.default` | `Semantic / Color / Border / Default` | `Primitive / Color / Neutral / 200` (`#E2E8F0`) | `Primitive / Color / Neutral / 800` (`#1E293B`) |
| `color.border.control` | `Semantic / Color / Border / Control` | `Primitive / Color / Neutral / 500` (`#64748B`) | `Primitive / Color / Neutral / 500` (`#64748B`) |
| `color.border.controlHover` | `Semantic / Color / Border / Control Hover` | `Primitive / Color / Neutral / 600` (`#475569`) | `Primitive / Color / Neutral / 400` (`#94A3B8`) |
| `color.action.primary.default` | `Semantic / Color / Action / Primary / Default` | `Brand / Primary` (`#16610E`) | `Brand / Primary` (`#16610E`) |

---

## 4. Typography Styles (13 Roles — Segoe UI Locked)

| Figma Text Style Name | Source Token Role | Family | Size | Weight | Line Height | Tracking |
|---|---|---|---|---|---|---|
| `Typography / Display / Lg` | `text.display.lg` | Segoe UI | 48px | 700 (Bold) | 60px (1.25) | -0.48px (-0.01em) |
| `Typography / Heading / Xl` | `text.heading.xl` | Segoe UI | 32px | 700 (Bold) | 40px (1.25) | -0.32px (-0.01em) |
| `Typography / Heading / Lg` | `text.heading.lg` | Segoe UI | 24px | 600 (Semibold) | 33px (1.375) | 0px |
| `Typography / Heading / Md` | `text.heading.md` | Segoe UI | 20px | 600 (Semibold) | 27.5px (1.375) | 0px |
| `Typography / Heading / Sm` | `text.heading.sm` | Segoe UI | 16px | 600 (Semibold) | 22px (1.375) | 0px |
| `Typography / Body / Lg` | `text.body.lg` | Segoe UI | 18px | 400 (Regular) | 29.3px (1.625) | 0px |
| `Typography / Body / Md` | `text.body.md` | Segoe UI | 16px | 400 (Regular) | 24px (1.5) | 0px |
| `Typography / Body / Sm` | `text.body.sm` | Segoe UI | 14px | 400 (Regular) | 21px (1.5) | 0px |
| `Typography / Label / Lg` | `text.label.lg` | Segoe UI | 16px | 500 (Medium) | 20px (1.25) | 0px |
| `Typography / Label / Md` | `text.label.md` | Segoe UI | 14px | 500 (Medium) | 17.5px (1.25) | 0px |
| `Typography / Label / Sm` | `text.label.sm` | Segoe UI | 12px | 500 (Medium) | 15px (1.25) | 0px |
| `Typography / Caption` | `text.caption` | Segoe UI | 12px | 400 (Regular) | 18px (1.5) | 0px |
| `Typography / Code` | `text.code` | Consolas | 14px | 400 (Regular) | 21px (1.5) | 0px |

---

## 5. Effect Styles (Elevation Levels 0–3)

| Figma Effect Style Name | Level | CSS Shadow Value | Figma Layers |
|---|---|---|---|
| `Effect / Elevation / 0` | 0 | `none` | 0 (Flat surface reset) |
| `Effect / Elevation / 1` | 1 | `0 1px 3px 0 rgba(15,23,42,0.06), 0 1px 2px -1px rgba(15,23,42,0.06)` | 2 drop-shadow layers |
| `Effect / Elevation / 2` | 2 | `0 6px 12px -2px rgba(15,23,42,0.08), 0 2px 4px -2px rgba(15,23,42,0.06)` | 2 drop-shadow layers |
| `Effect / Elevation / 3` | 3 | `0 16px 24px -4px rgba(15,23,42,0.10), 0 4px 8px -2px rgba(15,23,42,0.06)` | 2 drop-shadow layers |

---

## 6. Numerical Foundations (Spacing, Radius, Borders)

- **Spacing Scale (14 steps):** `0`, `2`, `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64`, `80`, `96` (mapped to `Primitive / Space / {step}`)
- **Radius Scale (7 steps):** `0`, `2`, `4`, `8`, `12`, `16`, `Full` (mapped to `Primitive / Radius / {step}`, where `Full = 9999px`)
- **Border Scale (3 steps):** `0`, `1`, `2` (mapped to `Primitive / Border / {step}`)

---

## 7. Layout & Motion Classifications

| Concept | Code Token | Classification | Figma Implementation |
|---|---|---|---|
| Breakpoint Base | - | Documentation-only | Mobile canvas guideline |
| Breakpoint md (768px) | `breakpoint.md` | Variable & Documentation-only | `Primitive / Breakpoint / Md` |
| Breakpoint lg (1024px) | `breakpoint.lg` | Variable & Documentation-only | `Primitive / Breakpoint / Lg` |
| Gutters (16, 24, 32px) | `layout.gutter.*` | Variable & Grid Metadata | `Semantic / Layout / Gutter / *` |
| Grids (4, 8, 12 cols) | - | Layout Grid Metadata | Frame grid guides |
| Containers (fluid, 80rem, 65ch) | - | Documentation-only | Frame max constraints (80rem = 1280px) |
| Motion Durations (0, 100, 200, 300ms) | `motion.duration.*` | Variable | `Primitive / Motion / Duration / *` |
| Motion Easings (cubic-bezier) | `motion.easing.*` | Documentation-only metadata | Prototyping transition curves |
