# Airdata Design System — Component Catalog & API Reference

The API examples below cover the baseline. The [code parity matrix](../CODE_PARITY_V1.md) maps the 42 functional families and the [current package barrel](../packages/design-system/src/components/index.ts) lists the available exports.

This document provides a TypeScript API reference for the original 23-module release baseline and 27 named icons in `@airdata/design-system` v0.1.0.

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

## 3. React icon exports (27 Seed Icons)

The separate Figma catalog contains 200 symbols, each with Outline, Filled and Accent variants. [Kiểu hiển thị biểu tượng](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4268-1449)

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


---

## 4. Figma Component Catalog (42 Functional Families, 63 Physical Sets, 545 Variants)

This section provides the official, authoritative catalog of all components available in the Airdata Figma file (`MMpjP9AnveDuv43uqRxMsQ`), fully validated through native bridge execution on Figma Desktop.

### 3.1 Inventory Reconciliation Summary

To prevent ambiguity between physical canvas nodes and conceptual product families, the system distinguishes four concrete counts:

| Metric Category | Count | Definition & Composition |
|---|:---:|---|
| **Physical Component Sets** | **63** | Total `COMPONENT_SET` nodes across all canvas pages (Baseline: 20, Pilot: 20, DatePicker: 3, Expansion: 20). |
| **Total Physical Variants** | **545** | Total individual `COMPONENT` variant nodes contained within the 63 physical sets (198 + 106 + 28 + 213). |
| **Standalone Product Sets** | **44** | Physical sets designed for standalone application composition (Baseline: 20, Pilot Wired: 3, DatePicker: 1, Expansion: 20 = 469 variants). *Note: Includes both legacy baseline and pilot wired versions of Input and Checkbox.* |
| **Deduplicated Functional Families** | **42** | Unique conceptual UI families for designers and developers (44 product sets minus 2 physical duplicate sets for Input & Checkbox = 42 families). |
| **Helper, Glyph & Legacy Sets** | **19** | Auxiliary structural cells/rows, icon glyphs, and legacy prototypes (12 Pilot Glyphs + 4 Pilot Structural Helpers + 1 Pilot Legacy Prototype + 2 Calendar Helpers = 76 variants). |

---

### 3.2 Master Directory of 42 Functional Component Families

The table below details all 42 functional component families, specifying the **recommended master component** for production screen design, exact Figma canvas links, variant counts, available sizes/states, and legacy status markers.

> [!IMPORTANT]
> **Legacy Node Policy**: Legacy components are marked with **`[Legacy Baseline]`** or **`[Legacy Prototype]`** below. Designers should use the **Recommended** components for new screen layouts. Legacy master nodes on canvas **must NEVER be deleted, renamed, or modified**, preserving existing designs and baseline test suites.

| # | Functional Family | Recommended Master Component | Figma Node ID & Canvas Link | Canvas Page | Variants | Available Sizes / States / Properties | Version & Legacy Status |
|---|---|---|---|---|:---:|---|---|
| 1 | **Button** | `Button` | [`1:548`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-548) | Page 1 (`0:1`) | 15 | **Sizes:** `sm`, `md`, `lg`<br>**Variants:** `primary`, `secondary`, `subtle`, `ghost`, `danger`<br>**Props:** `Disabled`, `Loading`, `FullWidth`, `HasLeadingIcon`, `HasTrailingIcon`, `Label` | **Canonical Baseline** |
| 2 | **IconButton** | `IconButton` | [`1:624`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-624) | Page 1 (`0:1`) | 15 | **Sizes:** `sm`, `md`, `lg`<br>**Variants:** `primary`, `secondary`, `subtle`, `ghost`, `danger`<br>**Props:** `Disabled`, `Loading`, `AriaLabel` | **Canonical Baseline** |
| 3 | **Input** | `Pilot / Input (wired)` | [`4075:2462`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4075-2462) | Pilot / Airdata Evolution (`4034:84`) | 16 | **Sizes:** `sm`, `md`, `lg`<br>**States:** `default`, `hover`, `focus`, `disabled`<br>**Validation:** `none`, `error`<br>**Content:** `value`, `placeholder`<br>**Props:** `Value`, `Placeholder`, `LabelText`, `HasLabel`, `HelperText`, `ErrorMessage` | **RECOMMENDED (Wired Evolution)**<br>*Legacy:* [`Input` (1:657, 8v)](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-657) is `[Legacy Baseline - Do Not Delete/Rename]`. |
| 4 | **Textarea** | `Textarea` | [`1:694`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-694) | Page 1 (`0:1`) | 9 | **Sizes:** `sm`, `md`, `lg`<br>**States:** `default`, `focus`, `disabled`<br>**Resize:** `none`, `vertical`, `both`<br>**Validation:** `none`, `error`<br>**Props:** `LabelText`, `Placeholder`, `HelperText`, `ErrorMessage` | **Canonical Baseline** |
| 5 | **Badge** | `Badge` | [`1:803`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-803) | Page 1 (`0:1`) | 36 | **Sizes:** `sm`, `md`<br>**Variants:** `neutral`, `brand`, `success`, `warning`, `danger`, `info`<br>**Appearance:** `subtle`, `solid`<br>**Props:** `Label`, `HasIcon` | **Canonical Baseline** |
| 6 | **Checkbox** | `Pilot / Checkbox (wired)` | [`4072:1973`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4072-1973) | Pilot / Airdata Evolution (`4034:84`) | 12 | **Sizes:** `sm`, `md`, `lg`<br>**States:** `default`, `hover`, `focus`, `disabled`<br>**Props:** `Checked` (wires visible checkmark vector), `Indeterminate` (wires mixed vector), `LabelText`, `HelperText`, `Disabled`, `Invalid` | **RECOMMENDED (Wired Evolution)**<br>*Legacy:* [`Checkbox` (1:840, 12v)](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-840) is `[Legacy Baseline - Do Not Delete/Rename]`. |
| 7 | **Radio** | `Radio` | [`1:889`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-889) | Page 1 (`0:1`) | 12 | **Sizes:** `sm`, `md`, `lg`<br>**States:** `default`, `hover`, `focus`, `disabled`<br>**Props:** `Selected`, `LabelText`, `HelperText`, `Disabled` | **Canonical Baseline** |
| 8 | **Switch** | `Switch` | [`1:938`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=1-938) | Page 1 (`0:1`) | 12 | **Sizes:** `sm`, `md`, `lg`<br>**States:** `default`, `hover`, `focus`, `disabled`<br>**Props:** `On`, `LabelText`, `HelperText`, `Disabled`, `Invalid` | **Canonical Baseline** |
| 9 | **Select** | `Select` | [`9:103`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-103) | Page 1 (`0:1`) | 8 | **Sizes:** `sm`, `md`, `lg`<br>**States:** `default`, `hover`, `focus`, `disabled`<br>**Validation:** `none`, `error`<br>**Props:** `LabelText`, `ValueText`, `HelperText`, `Required` | **Canonical Baseline** |
| 10 | **Combobox** | `Combobox` | [`9:240`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-240) | Page 1 (`0:1`) | 10 | **Sizes:** `sm`, `md`, `lg`<br>**PopupState:** `closed`, `open`<br>**Validation:** `none`, `error`<br>**Props:** `LabelText`, `Placeholder`, `Value`, `Required` | **Canonical Baseline** |
| 11 | **Alert** | `Alert` | [`9:277`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-277) | Page 1 (`0:1`) | 4 | **Variants:** `info`, `success`, `warning`, `danger`<br>**Props:** `TitleText`, `DescriptionText`, `HasTitle`, `HasIcon`, `HasAction` | **Canonical Baseline** |
| 12 | **Spinner** | `Spinner` | [`9:296`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-296) | Page 1 (`0:1`) | 3 | **Sizes:** `sm`, `md`, `lg`<br>**Props:** `LabelText`, `HasLabel` | **Canonical Baseline** |
| 13 | **Progress** | `Progress` | [`9:369`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=9-369) | Page 1 (`0:1`) | 12 | **Sizes:** `sm`, `md`, `lg`<br>**Variants:** `brand`, `success`, `warning`, `danger`<br>**Props:** `LabelText` | **Canonical Baseline** |
| 14 | **Breadcrumb** | `Breadcrumb` | [`2004:87`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-87) | Page 1 (`0:1`) | 6 | **ItemType:** `link`, `current`<br>**Props:** `HasIcon`, `HasSeparator`, `Label 1..4` | **Canonical Baseline** |
| 15 | **Tabs** | `Tabs` | [`2004:100`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-100) | Page 1 (`0:1`) | 5 | **Sizes:** `sm`, `md`<br>**Orientation:** `horizontal`, `vertical`<br>**ItemState:** `default`, `active`, `disabled`<br>**Props:** `Label 1..4` | **Canonical Baseline** |
| 16 | **Pagination** | `Pagination` | [`2004:121`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-121) | Page 1 (`0:1`) | 7 | **ItemType:** `page`, `prev`, `next`, `jump-prev`, `jump-next`<br>**ItemState:** `default`, `current`, `disabled`<br>**Props:** `Label`, `Current` | **Canonical Baseline** |
| 17 | **Tooltip** | `Tooltip` | [`2004:138`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-138) | Page 1 (`0:1`) | 4 | **Side:** `top`, `bottom`, `left`, `right`<br>**Align:** `start`, `center`, `end`<br>**Props:** `Content` | **Canonical Baseline** |
| 18 | **Popover** | `Popover` | [`2004:151`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-151) | Page 1 (`0:1`) | 4 | **Side:** `top`, `bottom`, `left`, `right`<br>**Align:** `start`, `center`, `end`<br>**Props:** `Title`, `Content`, `HasClose` | **Canonical Baseline** |
| 19 | **Menu** | `Menu` | [`2004:196`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-196) | Page 1 (`0:1`) | 8 | **ItemType:** `item`, `checkbox`, `radio`<br>**ItemState:** `default`, `hover`, `focus`, `disabled`<br>**Props:** `Destructive`, `Label`, `Shortcut`, `HasIcon` | **Canonical Baseline** |
| 20 | **Dialog** | `Dialog` | [`2004:261`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=2004-261) | Page 1 (`0:1`) | 8 | **Anatomy:** `HasHeader`, `HasDescription`, `HasFooter`<br>**Props:** `Title`, `Description`, `ConfirmLabel`, `CancelLabel`, `HasClose` | **Canonical Baseline** |
| 21 | **DataTable** | `Pilot / DataTable` | [`4045:2249`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-2249) | Pilot / Airdata Evolution (`4034:84`) | 18 | **Density:** `compact`, `comfortable`<br>**Subcomponents:** Composed of [`Pilot / Cell`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4042-814) (8v) and [`Pilot / Row`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-966) (8v). Supports sort header, row selection, zebra striping, and pagination. | **RECOMMENDED (Pilot Evolution)** |
| 22 | **DatePicker** | `Airdata / DatePicker` | [`4103:5307`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4103-5307) | Airdata / States & DatePicker (`4103:3162`) | 12 | **Modes:** Single date, Date range<br>**States:** `default`, `hover`, `focus`, calendar dropdown open.<br>**Subcomponents:** Composed of [`Airdata / Calendar Day`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4103-3183) (10v) and [`Airdata / Calendar Panel`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4103-4186) (6v). | **RECOMMENDED (Full Calendar Evolution)**<br>*Legacy:* [`Pilot / DatePicker` (4045:2265, 3v)](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-2265) is `[Legacy Prototype - Do Not Delete/Rename]`. |
| 23 | **Avatar** | `Avatar` | [`4085:9910`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-9910) | Airdata / Expansion v1 (`4085:9840`) | 6 | **Sizes:** `sm`, `md`, `lg`<br>**Type:** `icon`, `initials`, `image`<br>**Shape:** `circle`, `square`<br>**Props:** `Badge`, `Initials`, `Count` | **Expansion v1 (Audited)**<br>*(See Backlog for 5 raw paints)* |
| 24 | **Card** | `Card` | [`4085:10005`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10005) | Airdata / Expansion v1 (`4085:9840`) | 6 | **Sizes:** `sm`, `md`<br>**Props:** `Bordered`, `Head`, `Cover`, `Actions`, `Title`, `Subtitle`, `Description`, `Action label` | **Expansion v1 (Audited)** |
| 25 | **Collapse** | `Collapse` | [`4085:10231`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10231) | Airdata / Expansion v1 (`4085:9840`) | 24 | **Item Count:** 1–7 panels<br>**States:** `default`, `active`, `disabled`<br>**Props:** `Borderless`, `Panel title 1..7`, `Content` | **Expansion v1 (Audited)** |
| 26 | **Descriptions** | `Descriptions` | [`4085:10398`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10398) | Airdata / Expansion v1 (`4085:9840`) | 2 | **Layout:** `horizontal`, `vertical`<br>**Sizes:** `sm`, `md`<br>**Props:** `Bordered`, `Title`, `Extra`, flight telemetry data item fields | **Expansion v1 (Audited)** |
| 27 | **Divider** | `Divider` | [`4085:10431`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10431) | Airdata / Expansion v1 (`4085:9840`) | 6 | **Type:** `horizontal`, `vertical`<br>**Orientation:** `left`, `center`, `right`<br>**Props:** `Dashed`, `Title`, text labels | **Expansion v1 (Audited)** |
| 28 | **Drawer** | `Drawer` | [`4085:10460`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10460) | Airdata / Expansion v1 (`4085:9840`) | 2 | **Placement:** `right`, `bottom`<br>**Props:** `Title`, `Cancel label`, `Confirm label`, `Content` | **Expansion v1 (Audited)** |
| 29 | **Empty** | `Empty` | [`4085:10475`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10475) | Airdata / Expansion v1 (`4085:9840`) | 1 | **Variant:** `simple`<br>**Props:** `Message` | **Expansion v1 (Audited)** |
| 30 | **InputNumber** | `InputNumber` | [`4085:10587`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10587) | Airdata / Expansion v1 (`4085:9840`) | 24 | **Presets:** `basic`, `addon`, `prefix`<br>**States:** `default`, `hover`, `focus`, `disabled`<br>**Props:** `Value`, `Addon label`, `Prefix label` | **Expansion v1 (Audited)** |
| 31 | **List** | `List` | [`4085:10729`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10729) | Airdata / Expansion v1 (`4085:9840`) | 6 | **Sizes:** `sm`, `md`, `lg`<br>**Props:** `Header`, `Footer`, `Load More`, item labels 1..5 | **Expansion v1 (Audited)** |
| 32 | **Notification** | `Notification` | [`4085:10767`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10767) | Airdata / Expansion v1 (`4085:9840`) | 2 | **Icon:** `info`, `success`<br>**Props:** `Title`, `Description`, `Action label` | **Expansion v1 (Audited)** |
| 33 | **Rate** | `Rate` | [`4085:10876`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10876) | Airdata / Expansion v1 (`4085:9840`) | 24 | **Items:** 1–5 stars<br>**Rating:** 1–5<br>**States:** `default`, `hover`, `disabled`<br>**Props:** `Custom Icon` | **Expansion v1 (Audited)** |
| 34 | **Result** | `Result` | [`4085:10956`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-10956) | Airdata / Expansion v1 (`4085:9840`) | 6 | **Status:** `success`, `error`, `info`, `warning`, `404`, `500`<br>**Props:** `Subtitle`, `Extra`, operational feedback text labels | **Expansion v1 (Audited)** |
| 35 | **Segmented** | `Segmented` | [`4085:11074`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11074) | Airdata / Expansion v1 (`4085:9840`) | 24 | **Sizes:** `sm`, `md`, `lg`<br>**States:** `default`, `hover`, `disabled`<br>**Props:** `Icon`, time range options (Day, Week, Month, Quarter, Year) | **Expansion v1 (Audited)** |
| 36 | **Skeleton** | `Skeleton` | [`4085:11101`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11101) | Airdata / Expansion v1 (`4085:9840`) | 1 | **Variant:** `card-list`<br>**Role:** Content loading placeholder | **Expansion v1 (Audited)** |
| 37 | **Slider** | `Slider` | [`4085:11223`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11223) | Airdata / Expansion v1 (`4085:9840`) | 24 | **States:** `default`, `hover`, `focus`, `disabled`<br>**Props:** `Range`, `Icon`, `Marks` (0, 8, 16, 24) | **Expansion v1 (Audited)** |
| 38 | **Statistic** | `Statistic` | [`4085:11309`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11309) | Airdata / Expansion v1 (`4085:9840`) | 6 | **Props:** `Trend` (up/down), `Button`, `Prefix`, `Suffix`, Title, Value, Trend value | **Expansion v1 (Audited)** |
| 39 | **Steps** | `Steps` | [`4085:11552`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11552) | Airdata / Expansion v1 (`4085:9840`) | 6 | **Item Count:** 3–5 steps<br>**Direction:** `horizontal`, `vertical`<br>**Sizes:** `sm`, `md`<br>**Props:** `Description`, step labels & numbers | **Expansion v1 (Audited)** |
| 40 | **Tag** | `Tag` | [`4085:11581`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11581) | Airdata / Expansion v1 (`4085:9840`) | 24 | **Color:** `magenta`, `volcano`, `red`, `orange`, `gold`, `lime` (6 colors, zero neutral)<br>**States:** `default`, `hover`, `focus`, `disabled`<br>**Props:** `Icon` (`false`, `true`), text labels | **Expansion v1 (Audited)** |
| 41 | **Timeline** | `Timeline` | [`4085:11680`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11680) | Airdata / Expansion v1 (`4085:9840`) | 3 | **Mode:** `left`, `alternate`, `right`<br>**Props:** `Event label 1..4` | **Expansion v1 (Audited)** |
| 42 | **Upload** | `Upload` | [`4085:11741`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4085-11741) | Airdata / Expansion v1 (`4085:9840`) | 16 | **Type:** `file`, `picture`<br>**Uploaded:** `false`, `true`<br>**States:** `default`, `hover`, `focus`, `disabled`<br>**Props:** `Upload label`, `File name 1..3` | **Expansion v1 (Audited)** |

---

### 3.3 Inventory of 19 Helper, Glyph & Legacy Prototype Sets

The 19 auxiliary sets (76 variants) provide foundational subcomponents, vector icon glyphs, and preserved historical prototypes:

#### A. 12 Pilot Vector Glyphs (Page `4034:84`, 36 variants total — 3 variants each)
Authoring layers for icon slot compositions in tables and forms:
1. `Pilot / Glyph / Utility / Home` ([`4038:101`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-101), 3v)
2. `Pilot / Glyph / Utility / Search` ([`4038:114`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-114), 3v)
3. `Pilot / Glyph / Utility / User` ([`4038:127`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-127), 3v)
4. `Pilot / Glyph / Utility / Settings` ([`4038:140`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-140), 3v)
5. `Pilot / Glyph / Utility / Calendar` ([`4038:159`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-159), 3v)
6. `Pilot / Glyph / Utility / Edit` ([`4038:173`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-173), 3v)
7. `Pilot / Glyph / Signature / Aircraft` ([`4038:184`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-184), 3v)
8. `Pilot / Glyph / Signature / Airport` ([`4038:203`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-203), 3v)
9. `Pilot / Glyph / Signature / Route` ([`4038:220`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-220), 3v)
10. `Pilot / Glyph / Signature / Map` ([`4038:240`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-240), 3v)
11. `Pilot / Glyph / Signature / Radar` ([`4038:265`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-265), 3v)
12. `Pilot / Glyph / Signature / FlightAnalytics` ([`4038:282`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-282), 3v)

#### B. 4 Pilot Structural Helpers (Page `4034:84`, 21 variants total)
13. `Pilot / Icon Slot` ([`4038:301`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4038-301), 3v) — Subcomponent swap container.
14. `Pilot / Cell` ([`4042:814`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4042-814), 8v) — Individual table data/header cell primitive.
15. `Pilot / Row` ([`4045:966`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-966), 8v) — Composed tabular row primitive.
16. `Pilot / Flight Form` ([`4045:2338`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-2338), 2v) — Flight booking form review container.

#### C. 1 Pilot Legacy Prototype (Page `4034:84`, 3 variants)
17. `Pilot / DatePicker` ([`4045:2265`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4045-2265), 3v) — **[Legacy Prototype - Do Not Delete/Rename]**. Early prototype date input.

#### D. 2 DatePicker Structural Helpers (Page `4103:3162`, 16 variants total)
18. `Airdata / Calendar Day` ([`4103:3183`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4103-3183), 10v) — Calendar cell with states (default, selected, range-start, range-end, in-range, disabled).
19. `Airdata / Calendar Panel` ([`4103:4186`](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/Airdata-DS-%E2%80%94-06B.2C-Spike-Test?node-id=4103-4186), 6v) — Month/Year grid calendar panel container.

---

### 3.4 Designer Usage Guidelines

#### A. Design Token Usage & Binding Rules
1. **Always Bind to Semantic Tokens**: When creating frames or layouts, apply fills, strokes, and text colors from `DS / Semantic` (`Surface / *`, `Text / *`, `Border / *`, `Action / *`).
2. **Never Detach or Hardcode Hex Values**: Do not enter raw hex colors (e.g. `#16610E`, `#FFFFFF`, `#0F172A`). Always select the corresponding token variable.
3. **Brand Identity**: The primary corporate brand color is **Airdata Forest Green (`#16610E`)**, mapped via `DS / Theme -> Brand / Primary`.

#### B. Typography System & Actual Canvas Styles
- **Primary Typeface**: Airdata UI is used for interface text and technical labels. The [Airdata UI style guide](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4321-695) shows the 17 current styles.
- **Foundation Typography Tokens (13 Baseline Styles)**:
  Derived from `figma/foundations/text-styles.json`:
  - Display: `Typography / Display / Lg` (48px / 60px, Bold 700)
  - Headings: `Typography / Heading / Xl` (32px / 40px), `Heading / Lg` (24px / 33px), `Heading / Md` (20px / 27.5px), `Heading / Sm` (16px / 22px)
  - Body: `Typography / Body / Lg` (18px / 29.3px), `Body / Md` (16px / 24px), `Body / Sm` (14px / 21px)
  - Labels: `Typography / Label / Lg` (16px / 20px), `Label / Md` (14px / 17.5px), `Label / Sm` (12px / 15px)
  - Captions & Code: `Typography / Caption` (12px / 18px), `Typography / Code` (14px / 21px, Airdata UI)
- **Actual Canvas Expansion Text Styles**:
  The live canvas file contains additional expansion text styles created and bound to component text layers:
  - `Typography / Expansion / 24 / Regular` (bound on `Statistic` and `Result` values)
  - Additional `Typography / Expansion / {size} / {face}` styles in the document namespace.
  *Note: The live document is not restricted to only 13 styles; total text styles in the file include both the 13 Foundation tokens and the active Expansion styles.*
- **Zero Inline Overrides**: All 651 audited text layers across Expansion variants are 100% bound to designated text styles. Designers must never use detached or unstyled inline fonts.

#### C. Component Overrides Policy
- **Permitted Overrides**:
  - Text string content (`characters`) on exposed text layers.
  - Component property toggles and variant selections in the right-hand inspector.
  - Nested instance swaps in designated slot frames (e.g. `Pilot / Icon Slot`).
- **Prohibited Overrides**:
  - **Never Detach Component Instances** (`Detach Instance` / `Ctrl+Alt+B` / `Cmd+Option+B`).
  - **Never Modify Master Geometry**: Do not drag-resize inner components that break auto-layout constraints.
  - **Never Alter Master Node Hierarchy**: Do not add, remove, or reorder layers inside a component instance.

#### D. Known System Limitations
1. **Desktop-First Scope**: Canvas screens and components are optimized for desktop resolutions (1440px standard, 1024px minimum). Dedicated mobile responsive variants (< 768px) are planned for a subsequent release.
2. **Provisional Dark Mode**: Dark mode tokens exist in `DS / Semantic` as provisional assignments. Light mode remains the sole approved production baseline.
3. **Prototyping Connections**: Interactive prototype wires (screen transitions, click interactions) are not embedded in library masters; wire transitions at the screen composition level.

---

### 3.5 Technical Backlog & Maintenance

1. **Avatar 5 Raw `#FFFFFF` Paints on Layer `Glyph`**:
   - **Observation**: 5 variants of `Avatar` (`4085:9910`) use unlinked hex `#FFFFFF` fills on layer `Glyph` as an icon fallback.
   - **Backlog Action**: Before binding to a semantic token (e.g., `Semantic / Color / Text / Inverse` or `Primitive / Color / White`), measure the exact luminance contrast ratio ($L_1 / L_2$) against the background fill of each specific avatar variant under WCAG 2.1 SC 1.4.11 (3:1 for non-text graphics) or SC 1.4.3 (4.5:1 / 7:1 for text/initials).
   - **Constraint**: Do not patch master components on canvas without prior contrast evaluation and token sign-off.
2. **Baseline Protection Guarantee**:
   - Page 1 (`0:1`, 20 sets, 198 variants) is the inviolable foundation baseline. All evolutions (wired inputs, data tables, datepickers, expansion sets) reside on separate, dedicated pages (`4034:84`, `4103:3162`, `4085:9840`).
