'use client';

import * as React from 'react';
import {
  Button,
  IconButton,
  Input,
  Textarea,
  Combobox,
  ComboboxOption,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DataTable,
  DataTableColumn,
  DataTableSorting,
  Badge,
} from '@airdata/design-system';
import {
  AircraftIcon,
  DownloadIcon,
  RadarIcon,
  HomeIcon,
  SortNeutralIcon,
  SortAscendingIcon,
  SortDescendingIcon,
} from '@airdata/design-system/icons';

// 1. Button & IconButton
export function ActionToolbar() {
  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <Button variant="primary" size="md" leadingIcon={<AircraftIcon accent />}>
        Deploy Telemetry
      </Button>
      <Button variant="secondary" size="md">
        Cancel Flight
      </Button>
      <Button variant="subtle" size="md">
        View Logs
      </Button>
      <IconButton
        variant="ghost"
        size="md"
        aria-label="Download flight manifest"
        icon={<DownloadIcon />}
      />
    </div>
  );
}

// 2. Form Controls (Input, Textarea, Combobox)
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

// 3. Accessible Dialog / Modal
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

// 4. Mission-Critical DataTable with Sorting & Density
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

// 5. Iconography System
export function NavigationPanel() {
  return (
    <div style={{ display: 'flex', gap: '12px' }}>
      <AircraftIcon size="md" accent />
      <RadarIcon size="md" accent />
      <HomeIcon size="md" />
      <SortNeutralIcon size="sm" />
      <SortAscendingIcon size="sm" />
      <SortDescendingIcon size="sm" />
    </div>
  );
}
