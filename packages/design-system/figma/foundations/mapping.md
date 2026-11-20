# Airdata Design System — Code to Figma Mapping Directory

This document provides a human-readable bridge between the authoritative code design tokens and their corresponding Figma variables and styles.

**Source of Truth:** Code Design Tokens (`packages/design-system/src/tokens/`)  
**Sync Status:** Phase 04A Foundations Synchronized  
**Fingerprint:** `7a92b8cc3bf45b9e2d9c30aee91da1d26575994a60761e0fa61bec2f685421bc`

---

## 1. Variable Collections & Modes Architecture

| Collection | Mode(s) | Status | Purpose |
|---|---|---|---|
| **DS / Primitives** | `Value` | Stable | Raw color scales, dimensions, borders, and radius steps |
| **DS / Theme** | `Airdata` | Stable | Official Airdata corporate identity roles (`#16610E`) and theme radius roles |
| **DS / Semantic** | `Light` / `Dark (Provisional)` | Light: Stable<br>Dark: Provisional | Contextual UI purpose (text, surface, border, action, feedback) |

---

## 2. Theme Roles & Brand Identity Alias Contract

| Code Token | Figma Variable Name | Collection | Raw Alias Reference | Resolved Value |
|---|---|---|---|---|
| `theme.brand.primary` | `Brand / Primary` | DS / Theme | `{brand.airdata.green}` | Resolved `#16610E` (Contrast reference: 7.64:1 on white) |
| `theme.brand.primaryHover` | `Brand / Primary Hover` | DS / Theme | `{brand.airdata.green-800}` | Resolved `#10470A` |
| `theme.brand.primaryActive` | `Brand / Primary Active` | DS / Theme | `{brand.airdata.green-900}` | Resolved `#0A2E06` |
| `theme.brand.primarySubtle` | `Brand / Primary Subtle` | DS / Theme | `{brand.airdata.green-50}` | Resolved `#E8F5E5` |
| `theme.brand.primaryBorder` | `Brand / Primary Border` | DS / Theme | `{brand.airdata.green-300}` | Resolved `#77C265` |
| `theme.brand.onPrimary` | `Brand / On Primary` | DS / Theme | `{color.neutral.0}` | Resolved `#FFFFFF` |
| `theme.brand.focus` | `Brand / Focus` | DS / Theme | `{brand.airdata.green}` | Resolved `#16610E` (Contrast reference: 7.64:1 on white) |
| `theme.radius.none` | `Radius / None` | DS / Theme | `{radius.0}` | 0px |
| `theme.radius.sm` | `Radius / Sm` | DS / Theme | `{radius.4}` | 4px |
| `theme.radius.md` | `Radius / Md` | DS / Theme | `{radius.8}` | 8px |
| `theme.radius.lg` | `Radius / Lg` | DS / Theme | `{radius.12}` | 12px |
| `theme.radius.full` | `Radius / Full` | DS / Theme | `{radius.full}` | 9999px |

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

## 4. Typography Styles (13 Roles — Airdata UI Locked)

| Figma Text Style Name | Source Token Role | Family | Size | Weight | Line Height | Tracking |
|---|---|---|---|---|---|---|
| `Typography / Display / Lg` | `text.display.lg` | Airdata UI | 48px | 700 (Bold) | 60px (1.25) | -0.48px (-0.01em) |
| `Typography / Heading / Xl` | `text.heading.xl` | Airdata UI | 32px | 700 (Bold) | 40px (1.25) | -0.32px (-0.01em) |
| `Typography / Heading / Lg` | `text.heading.lg` | Airdata UI | 24px | 600 (Semibold) | 33px (1.375) | 0px |
| `Typography / Heading / Md` | `text.heading.md` | Airdata UI | 20px | 600 (Semibold) | 27.5px (1.375) | 0px |
| `Typography / Heading / Sm` | `text.heading.sm` | Airdata UI | 16px | 600 (Semibold) | 22px (1.375) | 0px |
| `Typography / Body / Lg` | `text.body.lg` | Airdata UI | 18px | 400 (Regular) | 29.3px (1.625) | 0px |
| `Typography / Body / Md` | `text.body.md` | Airdata UI | 16px | 400 (Regular) | 24px (1.5) | 0px |
| `Typography / Body / Sm` | `text.body.sm` | Airdata UI | 14px | 400 (Regular) | 21px (1.5) | 0px |
| `Typography / Label / Lg` | `text.label.lg` | Airdata UI | 16px | 500 (Medium) | 20px (1.25) | 0px |
| `Typography / Label / Md` | `text.label.md` | Airdata UI | 14px | 500 (Medium) | 17.5px (1.25) | 0px |
| `Typography / Label / Sm` | `text.label.sm` | Airdata UI | 12px | 500 (Medium) | 15px (1.25) | 0px |
| `Typography / Caption` | `text.caption` | Airdata UI | 12px | 400 (Regular) | 18px (1.5) | 0px |
| `Typography / Code` | `text.code` | Airdata UI | 14px | 400 (Regular) | 21px (1.5) | 0px |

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

| Concept | Code Token | Representation | Usage Metadata | Figma Implementation |
|---|---|---|---|---|
| Breakpoint Base | - | documentation | mobile-first-baseline | Mobile canvas guideline |
| Breakpoint md (768px) | `breakpoint.md` | variable | responsive-breakpoint | `Primitive / Breakpoint / Md` |
| Breakpoint lg (1024px) | `breakpoint.lg` | variable | responsive-breakpoint | `Primitive / Breakpoint / Lg` |
| Gutters (16, 24, 32px) | `layout.gutter.*` | variable | layout-grid-gutter | `Semantic / Layout / Gutter / *` |
| Grids (4, 8, 12 cols) | - | documentation | figma-layout-grid | Frame grid guides |
| Containers (fluid, 80rem, 65ch) | - | documentation | frame-constraints | Frame max constraints (80rem = 1280px) |
| Motion Durations (0, 100, 200, 300ms) | `motion.duration.*` | variable | animation-duration | `Primitive / Motion / Duration / *` |
| Motion Easings (cubic-bezier) | `motion.easing.*` | documentation | transition-timing-function | Prototyping transition curves |
