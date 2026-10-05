import * as React from 'react';

// Airdata Design System — Canonical Single Consumer Stylesheet Entrypoint
import '@airdata/design-system/styles.css';

export const metadata = {
  title: 'Next 14 RSC Compatibility Test',
  description: 'Validates Airdata Design System in Next.js 14 App Router',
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
