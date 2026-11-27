# Airdata Iconography System Specification (Phase 03A)

This specification covers the 27 seed icons in the React package. The [Figma catalog](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4268-1449) contains 200 symbols in three styles. [Design-to-code workflow](../../../handoff/developer-onboarding.md)

## 1. Philosophy & Visual Direction

The Airdata Iconography System is built on a **Hybrid Signature Iconography** philosophy:
- **Base Style**: Rounded outline, technical, aviation-inspired, enterprise-grade, modern, and restrained.
- **Signature Style**: Retains the identical base geometry while adding a controlled, semantic **Airdata Brand Accent layer** (`theme.brand.primary` / `#16610E`).
- **React seed artwork**: Zero third-party icon libraries (no Lucide, Heroicons, Material Icons, FontAwesome, or traced assets). All vector paths are original, mathematically authored Airdata design system artwork.

---

## 2. Construction Grid & Metrics

| Property | Value | Description |
| :--- | :--- | :--- |
| **Grid Dimensions** | 24 × 24 px | Canonical reference coordinate bounding box |
| **Coordinate System** | `viewBox="0 0 24 24"` | Strict vector coordinate system |
| **Visual Safe Area** | 2px inset | Active geometry resides within coordinates `(2, 2)` to `(22, 22)` |
| **Optical Overflow** | Up to 1px | Sparingly permitted when required for visual balance (e.g. sharp points) |
| **Base Stroke Width** | 2px (`border.width.2`) | Uniform, consistent line weight across all icons |
| **Stroke Caps** | `stroke-linecap="round"` | Softened technical precision |
| **Stroke Joins** | `stroke-linejoin="round"` | Continuous aerodynamic junctions |
| **Stroke Alignment** | Center | Standard centered vector outline alignment |
| **Fill Policy** | `fill="none"` default | Fills permitted only for small status dots or accent blips |

---

## 3. Geometry Rules & Principles

- **Recognizable Silhouette**: Prioritize clear, unambiguous external contours over internal decorative details.
- **Low Detail / High Legibility**: Icons must retain instant legibility at 12px, 16px, 20px, 24px, and 32px.
- **Minimum Negative Space**: Maintain at least 2px of negative space between adjacent strokes to prevent raster clogging at 16px.
- **Optical Centering**: Heavy visual centers (e.g. circles, triangles) are optically centered rather than purely mathematically centered.
- **Symmetry & Balance**: Bilateral symmetry is enforced for centered objects (e.g. Aircraft, Runway, Bell, Trash).

---

## 4. Icon Categories & Seed Inventory

### A. Mono Utility Icons (14)
General user interface navigation, form controls, and systemic actions. Uses `currentColor`.

| Icon | Purpose | Key Visual Traits |
| :--- | :--- | :--- |
| `HomeIcon` | Main overview / cockpit | Architectural roof peak and doorway |
| `SearchIcon` | Query / aircraft / log filter | 45° angled handle with balanced lens |
| `UserIcon` | Pilot / dispatcher profile | Head circle with aerodynamic shoulder arc |
| `SettingsIcon` | Configuration / preferences | Symmetric 8-point technical gear with hub |
| `CalendarIcon` | Schedules / flight logs | Date grid matrix with binder pins |
| `BellIcon` | Notifications / ATC alerts | Resonant dome flare with bottom clapper |
| `DownloadIcon` | Export telemetry / PDF reports | Directional downward arrow with base tray |
| `UploadIcon` | Import manifests / flight plans | Directional upward arrow with base tray |
| `EditIcon` | Modify records / annotations | 45° angled drafting stylus with nib |
| `DeleteIcon` | Remove record / purge | Canister with lid handle and structural ribs |
| `CheckIcon` | Confirm / active state | Crisp 45° check mark |
| `CloseIcon` | Dismiss / clear filter | Centered 45° diagonal cross |
| `ChevronDownIcon`| Disclosure / dropdown | Restrained 90° angle chevron |
| `MoreHorizontalIcon`| Overflow / context actions | Trio of 2.5px centered action dots |

### B. Airdata Signature Aviation Icons (6)
Domain-specific icons representing aerospace entities and operations. Support the controlled Airdata accent layer.

| Icon | Concept | Accent Layer Application |
| :--- | :--- | :--- |
| `AircraftIcon` | Top-view fleet silhouette | Forward heading vector emanating from cockpit |
| `AirportIcon` | Runway perspective with centerline | Approach glideslope beacon & threshold lights |
| `RouteIcon` | Flight corridor & waypoint nodes | Active flight leg vector and destination fix |
| `MapIcon` | Folded 3-panel sectional chart | Navigational fix waypoint pin in center panel |
| `RadarIcon` | Airspace surveillance scope | Detected aircraft target return blip and track tick |
| `FlightAnalyticsIcon` | Telemetry baseline & climb envelope | Flight climb rate vector at trajectory apex |

### C. Status & Feedback Icons (4)
Semantic communication icons mapped to design system feedback roles.

| Icon | Semantic Role | Token Mapping |
| :--- | :--- | :--- |
| `WarningIcon` | Caution / advisory | `component.icon.color.warning` (`color.text.warning`) |
| `InfoIcon` | Information / guide | `component.icon.color.info` (`color.text.info`) |
| `SuccessIcon` | Confirmation / valid | `component.icon.color.success` (`color.text.success`) |
| `ErrorIcon` | Critical failure / error | `component.icon.color.error` (`color.text.error`) |

### D. Sort Integration Targets (3)
Replacement candidates for temporary Unicode glyphs (`▲`, `▼`, `⇅`) in data grids.

| Icon | Purpose | Integration Target |
| :--- | :--- | :--- |
| `SortNeutralIcon` | Unsorted state | Replaces `⇅` in DataTable header |
| `SortAscendingIcon` | Ascending sort (A-Z) | Replaces `▲` in DataTable header |
| `SortDescendingIcon` | Descending sort (Z-A) | Replaces `▼` in DataTable header |

---

## 5. Accent Layer Contract

The Airdata signature accent layer is designed to provide proprietary brand distinction without turning icons into multicolored illustrations.

```css
/* Base resting state: Mono */
.ds-icon {
  --ds-icon-accent: currentColor;
}

/* Accent active state: Resolves to Brand Primary */
.ds-icon--accent {
  --ds-icon-accent: var(--ds-component-icon-accent, var(--ds-theme-brand-primary));
}

.ds-icon__accent {
  stroke: var(--ds-icon-accent, currentColor);
}

.ds-icon__accent-fill {
  fill: var(--ds-icon-accent, currentColor);
  stroke: none;
}
```

### When NOT to Use Accent
1. **Never on Mono Utility Icons**: Do not apply accent to `HomeIcon`, `SearchIcon`, `SettingsIcon`, etc.
2. **Never with Status Colors**: Do not combine Airdata brand green with error, warning, or info icons.
3. **Never as Pure Decoration**: Accent must only highlight purposeful domain semantics (e.g. heading, glideslope beacon, detected radar target, waypoint fix).

> **Enforcement in Code**: The `createIcon` factory enforces this via `options.isSignature`. Only signature icons evaluate `effectiveAccent = isSignature && accent`. For mono and status icons, passing `accent={true}` is safely ignored with zero DOM or visual effect.

---

## 6. React Icon Architecture & API

### Direct Component Usage
```tsx
import { AircraftIcon, SearchIcon } from '@airdata/design-system';

// Direct export
<AircraftIcon size="lg" accent tone="brand" />
```

### Generic Wrapper Usage
```tsx
import { Icon, AircraftIcon } from '@airdata/design-system';

// Generic wrapper
<Icon icon={AircraftIcon} size="md" accent />
```

### Sizing Vocabulary

| Token | CSS Variable | Value | Purpose |
| :--- | :--- | :--- | :--- |
| `xs` | `--ds-component-icon-size-xs` | 12px (`space.12`) | Dense data table status badges, inline micro chips |
| `sm` | `--ds-component-icon-size-sm` | 16px (`space.16`) | Button icons (sm), form field leading/trailing icons |
| `md` | `--ds-component-icon-size-md` | 20px (`space.20`) | **Default** component icon, Button (md), navigation |
| `lg` | `--ds-component-icon-size-lg` | 24px (`space.24`) | Canonical design size, Button (lg), standalone actions |
| `xl` | `--ds-component-icon-size-xl` | 32px (`space.32`) | Empty states, feature headers, hero indicators |

---

## 7. Accessibility Contract

- **Decorative Icons (Default)**:
  - `decorative={true}` applies `aria-hidden="true"` and `focusable="false"`.
  - Icon is invisible to screen readers, preventing redundant announcement when adjacent to visible text.
- **Standalone Meaningful Icons**:
  - `decorative={false}` requires an accessible name via `title` or `aria-label`.
  - The component injects `<title id={titleId}>{title}</title>` and pairs it with `aria-labelledby={titleId}`, alongside `role="img"`.
  - **Dev Warning**: A warning is logged in development if `decorative={false}` is specified without `title` or `aria-label`.
- **Keyboard Navigation**:
  - SVGs are hardcoded with `focusable="false"` to prevent IE/legacy focus traps.

---

## 8. RTL & Directional Rules

- **Directional Icons**: Icons indicating progression (`ChevronDownIcon`, `DownloadIcon`, `UploadIcon`, `RouteIcon`) may require directional mirroring in right-to-left writing contexts.
- **Non-Directional Icons**: Physical objects (`AircraftIcon`, `AirportIcon`, `BellIcon`, `HomeIcon`, `SettingsIcon`, `RadarIcon`) **must never** be mirrored.

---

## 9. Figma Mapping

Naming hierarchy designed for 1:1 parity with future Figma Component Sets:

```
Icon / [Category] / [Name]
```

### Component Properties
- `Size`: `12` | `16` | `20` | `24` | `32`
- `Tone`: `Default` | `Muted` | `Brand` | `Success` | `Warning` | `Error` | `Info`
- `Style`: `Mono` | `Accent`

---

## 10. Future Contribution Checklist

When contributing a new icon:
1. Canonical grid: 24 × 24 px (`viewBox="0 0 24 24"`).
2. Safe area: 2px inset (`(2, 2)` to `(22, 22)`).
3. Stroke width: exactly 2px (`border.width.2`).
4. Caps and joins: `stroke-linecap="round"` and `stroke-linejoin="round"`.
5. Color contract: `stroke="currentColor"` and `fill="none"`. Zero hardcoded hex codes.
6. Accent layer: maximum 1 accent element using `.ds-icon__accent` or `.ds-icon__accent-fill`.
7. Clean geometry: zero transforms, zero masks, zero raster/base64 embeddings, zero inline styles.
8. Verify legibility at 16px and 20px before submission.
