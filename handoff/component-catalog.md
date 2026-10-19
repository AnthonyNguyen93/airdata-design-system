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
| 23 | **Icon** | 24x24 SVG iconography primitive | `xs`, `sm`, `md`, `lg`, `xl` | 27 Seed Icon Exports |

---

## 2. Detailed Component API Contracts

### 1. Button (`Button.types.ts`)
```typescript
export type ButtonVariant = 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;     // default: 'secondary'
  size?: ButtonSize;           // default: 'md'
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  loading?: boolean;           // default: false
  disabled?: boolean;          // default: false
  fullWidth?: boolean;         // default: false
}
```

### 2. IconButton (`IconButton.types.ts`)
```typescript
export type IconButtonVariant = 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonBaseProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: IconButtonVariant; // default: 'ghost'
  size?: IconButtonSize;       // default: 'md'
  icon: React.ReactNode;
  loading?: boolean;           // default: false
}

export type IconButtonProps =
  | (IconButtonBaseProps & { 'aria-label': string; 'aria-labelledby'?: string })
  | (IconButtonBaseProps & { 'aria-labelledby': string; 'aria-label'?: string });
```

### 3. Input (`Input.types.ts`)
```typescript
export type InputSize = 'sm' | 'md' | 'lg';
export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';

export interface InputBaseProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'children' | 'aria-invalid'> {
  size?: InputSize;            // default: 'md'
  type?: InputType;            // default: 'text'
  helperText?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  className?: string;
  controlClassName?: string;
}

export type InputProps =
  | (InputBaseProps & { label: React.ReactNode; 'aria-label'?: never; 'aria-labelledby'?: never })
  | (InputBaseProps & { label?: never; 'aria-label': string; 'aria-labelledby'?: never })
  | (InputBaseProps & { label?: never; 'aria-label'?: never; 'aria-labelledby': string });
```

### 4. Textarea (`Textarea.types.ts`)
```typescript
export type TextareaSize = 'sm' | 'md' | 'lg';
export type TextareaResize = 'none' | 'vertical' | 'both' | 'horizontal';

export interface TextareaBaseProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'aria-invalid'> {
  size?: TextareaSize;         // default: 'md'
  resize?: TextareaResize;     // default: 'vertical'
  helperText?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  className?: string;
  controlClassName?: string;
}

export type TextareaProps =
  | (TextareaBaseProps & { label: React.ReactNode; 'aria-label'?: never; 'aria-labelledby'?: never })
  | (TextareaBaseProps & { label?: never; 'aria-label': string; 'aria-labelledby'?: never })
  | (TextareaBaseProps & { label?: never; 'aria-label'?: never; 'aria-labelledby': string });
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
export type ComboboxSize = 'sm' | 'md' | 'lg';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxBaseProps {
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | undefined) => void;
  size?: ComboboxSize;         // default: 'md'
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  errorMessage?: React.ReactNode;
  helperText?: React.ReactNode;
  invalid?: boolean;
}

export type ComboboxProps =
  | (ComboboxBaseProps & { label: React.ReactNode; 'aria-label'?: never; 'aria-labelledby'?: never })
  | (ComboboxBaseProps & { label?: never; 'aria-label': string; 'aria-labelledby'?: never })
  | (ComboboxBaseProps & { label?: never; 'aria-label'?: never; 'aria-labelledby': string });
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
  children: React.ReactNode;
}
```

### 15. Tabs (`Tabs.types.ts`)
```typescript
export interface TabsProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
  children: React.ReactNode;
}
```

### 16. Pagination (`Pagination.types.ts`)
```typescript
export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  boundaryCount?: number;
  disabled?: boolean;
}
```

### 17. Tooltip (`Tooltip.types.ts`)
```typescript
export interface TooltipProps {
  children: React.ReactNode;
  delayDuration?: number;
}
export interface TooltipTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
}
export interface TooltipContentProps {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  children: React.ReactNode;
}
```

### 18. Popover (`Popover.types.ts`)
```typescript
export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}
```

### 19. Menu (`Menu.types.ts`)
```typescript
export interface MenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}
```

### 20. Dialog (`Dialog.types.ts`)
```typescript
export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export interface DialogTriggerProps extends React.HTMLAttributes<HTMLElement> {
  asChild?: boolean;
  children: React.ReactNode;
}

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}

export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
}

export interface DialogDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export interface DialogCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  children?: React.ReactNode;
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
  id: string;
  header: React.ReactNode;
  accessor?: keyof T | ((row: T) => React.ReactNode);
  sortable?: boolean;
  sortValue?: keyof T | ((row: T) => string | number | Date | boolean | null | undefined);
  compare?: (a: T, b: T) => number;
  sortButtonLabel?: string | ((direction: 'asc' | 'desc' | 'none') => string);
  align?: 'left' | 'center' | 'right';
  width?: string | number;
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableSorting {
  columnId: string;
  direction: 'asc' | 'desc';
}

export type DataTableDensity = 'compact' | 'comfortable';

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  density?: DataTableDensity;         // default: 'comfortable'
  striped?: boolean;
  hoverable?: boolean;
  selectable?: boolean;
  isRowSelectable?: (row: T) => boolean;
  selectedRowIds?: string[];
  defaultSelectedRowIds?: string[];
  onSelectedRowIdsChange?: (selectedRowIds: string[]) => void;
  sorting?: DataTableSorting | null;
  defaultSorting?: DataTableSorting | null;
  onSortingChange?: (sorting: DataTableSorting | null) => void;
  sortMode?: 'client' | 'server';     // default: 'client'
  emptyState?: React.ReactNode;
  loading?: boolean;
  loadingRows?: number;
  caption?: React.ReactNode;
}
```

> [!NOTE]
> **DataTable Density Invariance**: `DataTable` strictly honors the 2-mode density rule (`compact` | `comfortable`). Terms like `normal`, `relaxed`, or `standard` are invalid in code, verifiers, and Figma mappings. Advanced capabilities like virtualized scroll buffers, drag-to-reorder columns, and inline spreadsheet editing are intentionally out of scope.

---

## 3. Iconography System (27 Seed Icons)

The iconography system is defined under `src/components/Icon/`. All 27 icons are strictly source-derived:

```typescript
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type IconTone = 'default' | 'muted' | 'brand' | 'success' | 'warning' | 'error' | 'info';

export interface IconProps extends React.SVGAttributes<SVGSVGElement> {
  size?: IconSize;      // xs: 12px, sm: 16px, md: 20px (default), lg: 24px, xl: 32px
  tone?: IconTone;      // default: 'default'
  accent?: boolean;     // Available ONLY on 6 Signature Aviation icons (default: false)
  decorative?: boolean; // default: true
  title?: string;
  'aria-label'?: string;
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

### C. Status & Feedback Icons (4 Icons — Semantic Tone Colors)
- `WarningIcon`
- `InfoIcon`
- `SuccessIcon`
- `ErrorIcon`

### D. DataTable Sort Targets (3 Icons — Sort State Indication)
- `SortNeutralIcon`
- `SortAscendingIcon`
- `SortDescendingIcon`

> [!CAUTION]
> Do NOT use invented icon names (such as synthetic ChevronLeft, ChevronRight, ChevronUp, AlertCircle, CheckCircle, Filter). They do not exist in the codebase.
