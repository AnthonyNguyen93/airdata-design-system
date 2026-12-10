# Tài liệu bàn giao DEV · Airdata Design System

This guide provides step-by-step instructions for integrating `@airdata/design-system` into internal Airdata web applications, dashboards, and flight operations consoles.

---

## 1. Package Installation Workflow

### Local Audited Tarball Installation
> [!IMPORTANT]
> `@airdata/design-system` is an internal, proprietary library. It is **NOT** published to the public npm registry or GitHub Packages. Installation in consuming applications must be performed via a local tarball. Each new build needs its own release review and checksum.

To consume the package:

1. **Obtain the Audited Release Tarball**:
   Get `airdata-design-system-0.1.0.tgz` from the handoff owner. Compare its SHA-256 with the [release manifest](../packages/design-system/release/release-manifest.json). On macOS or Linux use `shasum -a 256 airdata-design-system-0.1.0.tgz`. On Windows PowerShell use `Get-FileHash airdata-design-system-0.1.0.tgz -Algorithm SHA256`.

   To build a copy from the identified candidate commit, run these commands from the repository root and compare the resulting hash before distributing it:
   ```bash
   npm ci
   npm run build --workspace @airdata/design-system
   cd packages/design-system
   npm pack
   ```
   This generates `airdata-design-system-0.1.0.tgz` in the package root.

2. **Install in Your Application**:
   On the application pilot branch, place the tarball in `vendor/` or the internal location provisioned by the team. Keep the relative path available to both developer machines and CI. If replacing an older tarball with the same `0.1.0` version and filename, run the install command again and verify the lockfile records the integrity of the new artifact. With React and ReactDOM `^18.3.0` already installed, run:
   ```bash
   npm install ./vendor/airdata-design-system-0.1.0.tgz
   ```
   The isolated fixture used React and ReactDOM `18.3.1`.

3. **Verify Installed Package Hygiene**:
   Your application's `node_modules/@airdata/design-system/` should contain only:
   - `dist/` (compiled CommonJS code and TypeScript declarations)
   - `styles.css` (canonical precompiled stylesheet)
   - `fonts/` contains the two Airdata UI WOFF2 files and their license. Keep their paths relative to the stylesheet when serving static assets.
   - `package.json`, `README.md`, `CHANGELOG.md`
   *(Zero test suites, source files, or internal tooling are leaked into the bundle).*

---

### Map a Figma icon to React

Look up the name in the [React export list](../packages/design-system/src/components/Icon/index.ts). `Calendar` maps to `CalendarIcon`. `RadarIcon` supports `accent`. For `TicketRefund` and `TicketExchange`, use the agreed SVG from Figma and preserve its 24 × 24 viewBox. For an icon-only button, name the button for the action it performs. The Figma property `Style` selects a visual variant. The [React icon props](../packages/design-system/src/components/Icon/Icon.types.ts) list the options supported by the package.

For the 10 social brands, use the approved variant from the [Figma social logo catalog](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4313-776). Export the vector for integration as an application asset. This catalog is outside the 27 React icon exports.

## 2. Environment & Compiler Configuration

### Supported Runtime Baseline
- **React & ReactDOM**: Peer dependency `^18.3.0` (Verified on `18.3.1`). *React 19 is explicitly NOT claimed or certified.*
- **Next.js**: The local App Router integration fixture was tested on `14.2.15`. Use a supported and patched framework version in your application.
- **TypeScript**: TypeScript `5.x` (Tested on `5.6.2`, target: `ES2020`).

### TypeScript Configuration (`tsconfig.json`)
To ensure TypeScript resolves the package's subpath exports (`./tokens`, `./icons`) accurately, configure `moduleResolution` to either `bundler` or `node16`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true
  }
}
```

### Public Package Subpaths & Export Map
The package provides four locked, strictly verified entry points:
- `@airdata/design-system`: Main CommonJS barrel covering 42 functional families, plus supporting exports such as `Table` and `Icon`. The release manifest covers the original 23-module baseline. Check the [current barrel](../packages/design-system/src/components/index.ts) for exact names and the [parity matrix](../CODE_PARITY_V1.md) for the family mapping.
- `@airdata/design-system/styles.css`: Package-root stylesheet with token CSS custom properties and resets.
- `@airdata/design-system/tokens`: Direct access to compiled design token constants (`dist/ts/tokens.js`).
- `@airdata/design-system/icons`: Dedicated icon subpath exporting all 27 verified SVG icons (`dist/components/Icon/index.js`).

---

## 3. Stylesheet Integration

Import the canonical design system stylesheet once at the application root. Its `@font-face` declarations load Airdata UI directly from the package for interface and technical text. No desktop font installation is needed for web development. In the browser Network panel, confirm both `.woff2` files can be served and check that rendered text uses Airdata UI.

### In Next.js 14 App Router (`app/layout.tsx`):
```tsx
import type { Metadata } from 'next';
import '@airdata/design-system/styles.css';

export const metadata: Metadata = {
  title: 'Airdata Flight Telemetry Console',
  description: 'Enterprise operations dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="airdata" data-color-scheme="light">
      <body>{children}</body>
    </html>
  );
}
```

### In Vite / Create React App (`src/main.tsx`):
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import '@airdata/design-system/styles.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div data-theme="airdata" data-color-scheme="light">
      <App />
    </div>
  </React.StrictMode>
);
```

---

## 4. Production API Code Examples (Type-Verified with TypeScript)

> [!NOTE]
> All code examples below have been compiled and verified with strict TypeScript against the public entrypoints of `@airdata/design-system`.

### A. Buttons & IconButtons
```tsx
import * as React from 'react';
import { Button, IconButton } from '@airdata/design-system';
import { AircraftIcon, DownloadIcon } from '@airdata/design-system/icons';

export function ActionToolbar() {
  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      {/* Primary action with dual-tone signature aviation icon */}
      <Button variant="primary" size="md" leadingIcon={<AircraftIcon accent />}>
        Deploy Telemetry
      </Button>

      {/* Secondary neutral bordered action */}
      <Button variant="secondary" size="md">
        Cancel Flight
      </Button>

      {/* Low-emphasis subtle action */}
      <Button variant="subtle" size="md">
        View Logs
      </Button>

      {/* Accessible icon-only button (aria-label is mandatory) */}
      <IconButton
        variant="ghost"
        size="md"
        aria-label="Download flight manifest"
        icon={<DownloadIcon />}
      />
    </div>
  );
}
```

### B. Form Controls (Input, Textarea, Combobox)
```tsx
'use client';

import * as React from 'react';
import { Input, Textarea, Combobox, ComboboxOption } from '@airdata/design-system';

const AIRPORTS: readonly ComboboxOption[] = [
  { value: 'HAN', label: 'Nội Bài International (HAN) — Hà Nội' },
  { value: 'SGN', label: 'Tân Sơn Nhất International (SGN) — TP. Hồ Chí Minh' },
  { value: 'DAD', label: 'Đà Nẵng International (DAD) — Đà Nẵng' },
];

export function FlightPlanForm() {
  const [airport, setAirport] = React.useState<string | undefined>('HAN');
  const [callsign, setCallsign] = React.useState('');
  const [remarks, setRemarks] = React.useState('');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
      <Input
        label="Flight Callsign"
        placeholder="e.g. VN-218"
        value={callsign}
        onChange={(e) => setCallsign(e.target.value)}
        helperText="Enter official ICAO flight designator"
      />

      <Combobox
        label="Departure Airport"
        options={AIRPORTS}
        value={airport}
        onValueChange={(val) => setAirport(val)}
        placeholder="Select departure..."
      />

      <Textarea
        label="Pilot Route Remarks"
        placeholder="Enter weather clearances, altitude deviations..."
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
        rows={4}
      />
    </div>
  );
}
```

### C. Accessible Dialog / Modal
```tsx
'use client';

import * as React from 'react';
import {
  Button,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@airdata/design-system';

export function EmergencyOverrideModal() {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="danger" size="md">Emergency Override</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Radar Transponder Override</DialogTitle>
          <DialogDescription>
            This action will squawk code 7700 to regional air traffic control. Immediate clearance response will be required.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" size="md">Stand Down</Button>
          </DialogClose>
          <Button variant="danger" size="md" onClick={() => setOpen(false)}>
            Broadcast Squawk 7700
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### D. Mission-Critical DataTable with Sorting & Density
```tsx
'use client';

import * as React from 'react';
import { DataTable, DataTableColumn, DataTableSorting, Badge } from '@airdata/design-system';

interface AircraftTelemetry {
  id: string;
  tailNumber: string;
  model: string;
  altitudeFt: number;
  groundSpeedKnots: number;
  status: 'airborne' | 'holding' | 'landed';
}

const FLEET_DATA: AircraftTelemetry[] = [
  { id: '1', tailNumber: 'VN-A861', model: 'Boeing 787-9', altitudeFt: 36000, groundSpeedKnots: 495, status: 'airborne' },
  { id: '2', tailNumber: 'VN-A898', model: 'Airbus A350-900', altitudeFt: 38000, groundSpeedKnots: 510, status: 'airborne' },
  { id: '3', tailNumber: 'VN-A601', model: 'Airbus A321neo', altitudeFt: 12000, groundSpeedKnots: 280, status: 'holding' },
];

const COLUMNS: DataTableColumn<AircraftTelemetry>[] = [
  { id: 'tailNumber', header: 'Tail Number', accessor: 'tailNumber', sortable: true },
  { id: 'model', header: 'Aircraft Model', accessor: 'model' },
  {
    id: 'altitudeFt',
    header: 'Altitude (ft)',
    sortable: true,
    accessor: (row) => `${row.altitudeFt.toLocaleString()} ft`,
    sortValue: (row) => row.altitudeFt,
  },
  {
    id: 'groundSpeedKnots',
    header: 'Speed (kts)',
    sortable: true,
    accessor: (row) => `${row.groundSpeedKnots} kts`,
    sortValue: (row) => row.groundSpeedKnots,
  },
  {
    id: 'status',
    header: 'Mission Status',
    accessor: (row) => (
      <Badge variant={row.status === 'airborne' ? 'success' : 'warning'}>
        {row.status.toUpperCase()}
      </Badge>
    ),
  },
];

export function FleetLiveMonitor() {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [sorting, setSorting] = React.useState<DataTableSorting | null>({
    columnId: 'altitudeFt',
    direction: 'desc',
  });

  return (
    <DataTable
      columns={COLUMNS}
      data={FLEET_DATA}
      getRowId={(row) => row.id}
      density="compact" // Strict density contract: 'compact' | 'comfortable'
      selectable
      selectedRowIds={selectedIds}
      onSelectedRowIdsChange={setSelectedIds}
      sorting={sorting}
      onSortingChange={setSorting}
      sortMode="client"
      caption="Live Vietnam Operations Airspace Telemetry"
    />
  );
}
```

### E. Iconography System
```tsx
import * as React from 'react';
import {
  AircraftIcon,
  RadarIcon,
  HomeIcon,
  SortNeutralIcon,
  SortAscendingIcon,
  SortDescendingIcon,
} from '@airdata/design-system/icons';

export function NavigationPanel() {
  return (
    <div style={{ display: 'flex', gap: '12px' }}>
      {/* Signature aviation icon with dual-tone green accent */}
      <AircraftIcon size="md" accent />
      <RadarIcon size="md" accent />

      {/* Mono utility icon (accent suppressed) */}
      <HomeIcon size="md" />

      {/* Official DataTable sorting targets */}
      <SortNeutralIcon size="sm" />
      <SortAscendingIcon size="sm" />
      <SortDescendingIcon size="sm" />
    </div>
  );
}
```

---

## 5. Next.js 14 App Router & SSR Best Practices

1. **Client Component Boundaries**:
   Components containing interactive state, popovers, portals, or keyboard event listeners must be used inside Client Components (`'use client'`). These include:
   - `Combobox`, `Select`
   - `Dialog`, `Popover`, `Menu`, `Tooltip`
   - `Tabs`
   - Interactive `DataTable` with client selection or sorting
2. **Server-Renderable Primitives**:
   Non-interactive presentation components render cleanly on the server without client JavaScript:
   - `Button`, `IconButton`
   - `Badge`, `Alert`, `Spinner`, `Progress`
   - `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`
   - All 27 icons from `@airdata/design-system/icons`
3. **Hydration Integrity**:
   Always wrap the root app layout with `<html data-theme="airdata" data-color-scheme="light">` to prevent theme flash and CSS variable computation mismatches during client hydration.

---

## 6. Accessibility Responsibilities

Consuming engineers are responsible for:
- Providing explicit `aria-label` or `aria-labelledby` attributes whenever using `IconButton` or icon-only buttons.
- Ensuring every `Dialog` instance has a discernible `DialogTitle` to satisfy WAI-ARIA modal dialog requirements.
- Verifying custom data table cell renderings maintain high-contrast legibility in Windows Forced Colors mode (`forced-colors: active`).

For full component specifications and property tables, proceed to the [Component Catalog](../docs/component-catalog.md).
