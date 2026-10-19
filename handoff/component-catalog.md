# Airdata Design System — Component Catalog & API Reference

This document provides the definitive API and TypeScript interface reference for all **23 component families** and **27 seed icons** in `@airdata/design-system` v0.1.0.

All prop contracts are extracted directly from the locked source `.types.ts` files under `packages/design-system/src/components/`.

---

## 1. Component Families Index

| # | Component Family | Primary Role | Density Support | Key Subcomponents |
|---|---|---|---|---|
| 1 | **Button** | Primary interactive action | `sm`, `md`, `lg` | — |
| 2 | **IconButton** | Compact icon-only trigger | `sm`, `md`, `lg` | — |
| 3 | **Input** | Single-line text data entry | `sm`, `md`, `lg` | — |
| 4 | **Textarea** | Multi-line text data entry | `sm`, `md`, `lg` | — |
| 5 | **Checkbox** | Binary or indeterminate selection | `sm`, `md`, `lg` | — |
| 6 | **Radio** | Mutually exclusive single selection | `sm`, `md`, `lg` | `RadioGroup` |
| 7 | **Switch** | Instant boolean activation toggle | `sm`, `md`, `lg` | — |
| 8 | **Select** | Native dropdown option selection | `sm`, `md`, `lg` | — |
| 9 | **Combobox** | Searchable autocomplete selection | `sm`, `md`, `lg` | — |
| 10 | **Badge** | Compact metadata status pill | `sm`, `md` | — |
| 11 | **Alert** | Prominent contextual notification banner | Standard | — |
| 12 | **Spinner** | Indeterminate loading indicator | `sm`, `md`, `lg` | — |
| 13 | **Progress** | Determinate linear progression bar | `sm`, `md`, `lg` | — |
| 14 | **Breadcrumb** | Hierarchical navigation trail | Standard | `BreadcrumbItem` |
| 15 | **Tabs** | Categorized view pane switcher | Standard | `TabsList`, `TabsTrigger`, `TabsPanel` |
| 16 | **Pagination** | Multi-page dataset navigation bar | Standard | — |
| 17 | **Tooltip** | Non-modal contextual hover/focus hint | Standard | `TooltipTrigger`, `TooltipContent` |
| 18 | **Popover** | Rich non-modal floating overlay | Standard | `PopoverTrigger`, `PopoverContent` |
| 19 | **Menu** | Action dropdown menu list | Standard | `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuSeparator`, `MenuLabel` |
| 20 | **Dialog** | Modal disruption overlay container | Standard | `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose` |
| 21 | **Table** | Semantic HTML tabular container | `compact`, `comfortable` | `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`, `TableContainer` |
| 22 | **DataTable** | High-performance telemetry data grid | `compact`, `comfortable` | `DataTableColumn`, `DataTableSorting` |
| 23 | **Icon** | 24x24 SVG iconography primitive | `sm`, `md`, `lg`, `xl` | 27 Seed Icon Exports |

---

## 2. Detailed Component API Contracts

### 1. Button (`Button.types.ts`)
```typescript
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant; // default: 'primary'
  size?: ButtonSize;       // default: 'md'
  isLoading?: boolean;     // default: false
  disabled?: boolean;      // default: false
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;     // default: false
}
```

### 2. IconButton (`IconButton.types.ts`)
```typescript
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon: React.ReactNode;
  'aria-label': string;    // Mandatory for accessibility
  isLoading?: boolean;
  disabled?: boolean;
}
```

### 3. Input (`Input.types.ts`)
```typescript
export type InputSize = 'sm' | 'md' | 'lg';
export type InputVariant = 'default' | 'filled';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: InputSize;
  variant?: InputVariant;
  error?: boolean;
  helperText?: string;
  label?: string;
  leftAddon?: React.ReactNode;
  rightAddon?: React.ReactNode;
}
```

### 4. Textarea (`Textarea.types.ts`)
```typescript
export type TextareaSize = 'sm' | 'md' | 'lg';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: TextareaSize;
  error?: boolean;
  helperText?: string;
  label?: string;
  rows?: number; // default: 3
}
```

### 5. Checkbox (`Checkbox.types.ts`)
```typescript
export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: CheckboxSize;
  checked?: boolean;
  indeterminate?: boolean;
  label?: React.ReactNode;
  error?: boolean;
  helperText?: string;
}
```

### 6. Radio & RadioGroup (`Radio.types.ts`)
```typescript
export type RadioSize = 'sm' | 'md' | 'lg';

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: RadioSize;
  label?: React.ReactNode;
}

export interface RadioGroupProps {
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
  children: React.ReactNode;
}
```

### 7. Switch (`Switch.types.ts`)
```typescript
export type SwitchSize = 'sm' | 'md' | 'lg';

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: SwitchSize;
  checked?: boolean;
  label?: React.ReactNode;
}
```

### 8. Select (`Select.types.ts`)
```typescript
export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  size?: SelectSize;
  error?: boolean;
  label?: string;
  helperText?: string;
  options: readonly SelectOption[];
}
```

### 9. Combobox (`Combobox.types.ts`)
```typescript
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: readonly ComboboxOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}
```

### 10. Badge (`Badge.types.ts`)
```typescript
export type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant; // default: 'neutral'
  size?: BadgeSize;       // default: 'md'
  rounded?: boolean;      // default: false
}
```

### 11. Alert (`Alert.types.ts`)
```typescript
export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant; // default: 'info'
  title?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}
```

### 12. Spinner (`Spinner.types.ts`)
```typescript
export type SpinnerSize = 'sm' | 'md' | 'lg';
export type SpinnerVariant = 'primary' | 'neutral' | 'white';

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;       // default: 'md'
  variant?: SpinnerVariant; // default: 'primary'
  'aria-label'?: string;    // default: 'Loading'
}
```

### 13. Progress (`Progress.types.ts`)
```typescript
export type ProgressSize = 'sm' | 'md' | 'lg';
export type ProgressVariant = 'primary' | 'success' | 'warning' | 'error';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;            // 0 to 100
  max?: number;             // default: 100
  size?: ProgressSize;      // default: 'md'
  variant?: ProgressVariant;// default: 'primary'
  showLabel?: boolean;      // default: false
}
```

### 14. Breadcrumb (`Breadcrumb.types.ts`)
```typescript
export interface BreadcrumbItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  href?: string;
  current?: boolean;
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  separator?: React.ReactNode;
}
```

### 15. Tabs (`Tabs.types.ts`)
```typescript
export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical'; // default: 'horizontal'
}
```

### 16. Pagination (`Pagination.types.ts`)
```typescript
export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number; // default: 1
}
```

### 17. Tooltip (`Tooltip.types.ts`)
```typescript
export interface TooltipProps {
  content: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left'; // default: 'top'
  align?: 'start' | 'center' | 'end';         // default: 'center'
  delayDuration?: number;                     // default: 300
  children: React.ReactElement;
}
```

### 18. Popover (`Popover.types.ts`)
```typescript
export interface PopoverProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  children: React.ReactNode;
}
```

### 19. Menu (`Menu.types.ts`)
```typescript
export interface MenuProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}
```

### 20. Dialog (`Dialog.types.ts`)
```typescript
export interface DialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}
```

### 21. Table (`Table.types.ts`)
```typescript
export type TableDensity = 'compact' | 'comfortable';

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  density?: TableDensity; // default: 'comfortable'
  striped?: boolean;      // default: false
  hoverable?: boolean;    // default: false
}
```

### 22. DataTable (`DataTable.types.ts`)
```typescript
export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  sortable?: boolean;
  render?: (row: T, index: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: string | number;
}

export type DataTableDensity = 'compact' | 'comfortable';

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  data: readonly T[];
  keyField: keyof T | string;
  density?: DataTableDensity;         // default: 'comfortable'
  striped?: boolean;
  hoverable?: boolean;
  selectable?: boolean;
  selectedRowIds?: readonly string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  loading?: boolean;
  sortMode?: 'client' | 'server';     // default: 'client'
  emptyState?: React.ReactNode;
  caption?: string;
}
```

> [!NOTE]
> **DataTable Density Invariance**: `DataTable` strictly honors the 2-mode density rule (`compact` | `comfortable`). Terms like `normal`, `relaxed`, or `standard` are invalid in code, verifiers, and Figma mappings. Advanced capabilities like virtualized scroll buffers, drag-to-reorder columns, and inline spreadsheet editing are intentionally out of scope.

---

## 3. Iconography System (27 Seed Icons)

The iconography system is defined under `src/components/Icon/`. All 27 icons are strictly source-derived:

```typescript
export type IconSize = 'sm' | 'md' | 'lg' | 'xl';

export interface IconProps extends React.SVGAttributes<SVGSVGElement> {
  size?: IconSize;      // sm: 16px, md: 24px, lg: 32px, xl: 40px
  accent?: boolean;     // Available ONLY on 6 Signature Aviation icons
}
```

### A. Signature Aviation Icons (6 Icons — Accent Permitted)
- `AircraftIcon`
- `AirportIcon`
- `RouteIcon`
- `MapIcon`
- `RadarIcon`
- `FlightAnalyticsIcon`

### B. Mono Utility Icons (14 Icons — Monochrome Only)
- `HomeIcon`
- `SearchIcon`
- `UserIcon`
- `SettingsIcon`
- `CalendarIcon`
- `BellIcon`
- `DownloadIcon`
- `UploadIcon`
- `EditIcon`
- `DeleteIcon`
- `CheckIcon`
- `CloseIcon`
- `ChevronDownIcon`
- `MoreHorizontalIcon`

### C. Status & Feedback Icons (4 Icons)
- `WarningIcon`
- `InfoIcon`
- `SuccessIcon`
- `ErrorIcon`

### D. DataTable Sort Target Icons (3 Icons)
- `SortNeutralIcon`
- `SortAscendingIcon`
- `SortDescendingIcon`

*(Note: Generic directional chevrons such as `ChevronLeftIcon`, `ChevronRightIcon`, `ChevronUpIcon` are not part of the locked 27-icon inventory).*
