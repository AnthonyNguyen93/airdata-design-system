import * as React from 'react';

// Airdata Design System - Design Token Bundle (Primitives, Semantic, Themes, Component Tokens)
import '@airdata/design-system/css/tokens.css';

// Airdata Design System - Internal Shell & Component Styles
import '@airdata/design-system/components/_internal/FieldShell.css';
import '@airdata/design-system/components/_internal/SelectionShell.css';
import '@airdata/design-system/components/Button/Button.css';
import '@airdata/design-system/components/IconButton/IconButton.css';
import '@airdata/design-system/components/Input/Input.css';
import '@airdata/design-system/components/Textarea/Textarea.css';
import '@airdata/design-system/components/Select/Select.css';
import '@airdata/design-system/components/Combobox/Combobox.css';
import '@airdata/design-system/components/Checkbox/Checkbox.css';
import '@airdata/design-system/components/Radio/Radio.css';
import '@airdata/design-system/components/Switch/Switch.css';
import '@airdata/design-system/components/Badge/Badge.css';
import '@airdata/design-system/components/Alert/Alert.css';
import '@airdata/design-system/components/Spinner/Spinner.css';
import '@airdata/design-system/components/Progress/Progress.css';
import '@airdata/design-system/components/Breadcrumb/Breadcrumb.css';
import '@airdata/design-system/components/Tabs/Tabs.css';
import '@airdata/design-system/components/Pagination/Pagination.css';
import '@airdata/design-system/components/Tooltip/Tooltip.css';
import '@airdata/design-system/components/Popover/Popover.css';
import '@airdata/design-system/components/Menu/Menu.css';
import '@airdata/design-system/components/Dialog/Dialog.css';
import '@airdata/design-system/components/Table/Table.css';
import '@airdata/design-system/components/DataTable/DataTable.css';

export const metadata = {
  title: 'Next 14 RSC Compatibility Test',
  description: 'Validates Design System Button & IconButton in Next.js 14 App Router',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="airdata">
      <body>{children}</body>
    </html>
  );
}
