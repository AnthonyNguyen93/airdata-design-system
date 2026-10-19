'use client';

import * as React from 'react';
import {
  Button,
  IconButton,
  Input,
  Textarea,
  Select,
  Combobox,
  ComboboxOption,
  Checkbox,
  Radio,
  Switch,
  Badge,
  Alert,
  Spinner,
  Progress,
  Breadcrumb,
  BreadcrumbItem,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsPanel,
  Pagination,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  Popover,
  PopoverTrigger,
  PopoverContent,
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuLabel,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
  TableContainer,
  DataTable,
  DataTableColumn,
  DataTableSorting,
  Icon,
  HomeIcon,
  SearchIcon,
  UserIcon,
  SettingsIcon,
  CalendarIcon,
  BellIcon,
  AircraftIcon,
  AirportIcon,
  RouteIcon,
  MapIcon,
  RadarIcon,
  FlightAnalyticsIcon,
  SuccessIcon,
  WarningIcon,
  ErrorIcon,
  InfoIcon,
} from '@airdata/design-system';

// Realistic Vietnamese Airport Dataset for enterprise aviation operations
const VIETNAM_AIRPORTS: readonly ComboboxOption[] = [
  { value: 'HAN', label: 'Nội Bài International (HAN) — Hà Nội' },
  { value: 'SGN', label: 'Tân Sơn Nhất International (SGN) — TP. Hồ Chí Minh' },
  { value: 'DAD', label: 'Đà Nẵng International (DAD) — Đà Nẵng' },
  { value: 'CXR', label: 'Cam Ranh International (CXR) — Khánh Hòa' },
  { value: 'PQC', label: 'Phú Quốc International (PQC) — Kiên Giang' },
  { value: 'HPH', label: 'Cát Bi International (HPH) — Hải Phòng' },
  { value: 'VCA', label: 'Cần Thơ International (VCA) — Cần Thơ' },
  { value: 'VII', label: 'Vinh Airport (VII) — Nghệ An' },
  { value: 'HUI', label: 'Phú Bài International (HUI) — Thừa Thiên Huế' },
];

interface ReviewFleetRecord {
  id: string;
  code: string;
  model: string;
  airline: string;
  seats: number;
  status: 'active' | 'maintenance';
}

const REVIEW_FLEET_DATA: ReviewFleetRecord[] = [
  { id: 'VN-A861', code: 'VN-A861', model: 'Boeing 787-9 Dreamliner', airline: 'Vietnam Airlines', seats: 274, status: 'active' },
  { id: 'VN-A888', code: 'VN-A888', model: 'Airbus A350-900 XWB', airline: 'Vietnam Airlines', seats: 305, status: 'active' },
  { id: 'VN-A690', code: 'VN-A690', model: 'Airbus A321-200 (Bảo dưỡng C-Check)', airline: 'Vietjet Air', seats: 230, status: 'maintenance' },
  { id: 'VN-A582', code: 'VN-A582', model: 'Boeing 787-10 Dreamliner', airline: 'Bamboo Airways', seats: 367, status: 'active' },
  { id: 'VN-A392', code: 'VN-A392', model: 'Airbus A321neo ACF', airline: 'Vietravel Airlines', seats: 220, status: 'active' },
];

const REVIEW_FLEET_COLUMNS: DataTableColumn<ReviewFleetRecord>[] = [
  { id: 'code', header: 'Số hiệu', accessor: 'code', sortable: true },
  { id: 'model', header: 'Dòng máy bay', accessor: 'model', sortable: true },
  { id: 'airline', header: 'Hãng khai thác', accessor: 'airline' },
  { id: 'seats', header: 'Số ghế', accessor: 'seats', sortable: true, align: 'end' },
];

export default function ReviewShowcasePage() {
  // Interactive demo states
  const [selectedAirport, setSelectedAirport] = React.useState<string | undefined>('HAN');
  const [formSubmitted, setFormSubmitted] = React.useState(false);
  const [submittedData, setSubmittedData] = React.useState<Record<string, string> | null>(null);
  const [reviewNavPage, setReviewNavPage] = React.useState(3);
  const [reviewDialogOpen, setReviewDialogOpen] = React.useState(false);
  const [reviewFlightAction, setReviewFlightAction] = React.useState<string | null>(null);

  // Table & DataTable interactive states
  const [tableSelectedIds, setTableSelectedIds] = React.useState<string[]>(['VN-A861']);
  const [tableSorting, setTableSorting] = React.useState<DataTableSorting | null>({
    columnId: 'code',
    direction: 'asc',
  });
  const [tablePage, setTablePage] = React.useState(1);
  const [tableLoading, setTableLoading] = React.useState(false);
  const [tableEmpty, setTableEmpty] = React.useState(false);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    formData.forEach((val, key) => {
      data[key] = String(val);
    });
    setSubmittedData(data);
    setFormSubmitted(true);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--ds-color-background-canvas, #F8FAFC)',
        color: 'var(--ds-color-text-primary, #0F172A)',
        fontFamily: 'var(--ds-theme-typography-family-sans, "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif)',
        paddingBottom: '5rem',
      }}
    >
      {/* Top Corporate Accent Bar */}
      <div
        style={{
          height: '4px',
          backgroundColor: 'var(--ds-theme-brand-primary, #16610E)',
          width: '100%',
        }}
      />

      {/* Sticky Quick Section Navigation */}
      <nav
        aria-label="Section Navigation"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          padding: '0.625rem 1.5rem',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: 'var(--ds-theme-brand-primary, #16610E)',
                display: 'inline-block',
              }}
            />
            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0F172A', letterSpacing: '-0.01em' }}>
              Airdata
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748B', borderLeft: '1px solid #CBD5E1', paddingLeft: '0.5rem' }}>
              Boss Review Showcase v2
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', fontSize: '0.8125rem' }}>
            {[
              { href: '#overview', label: 'Overview' },
              { href: '#foundation', label: 'Foundation' },
              { href: '#architecture', label: 'Token Architecture' },
              { href: '#components', label: 'Components' },
              { href: '#form-example', label: 'Form Example' },
              { href: '#states', label: 'States' },
              { href: '#combobox', label: 'Combobox' },
              { href: '#feedback-status', label: 'Feedback & Status' },
              { href: '#accessibility', label: 'Accessibility' },
              { href: '#figma-sync', label: 'Figma Sync' },
              { href: '#release-readiness', label: 'Release' },
              { href: '#handoff', label: 'Handoff' },
              { href: '#status', label: 'Status' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                style={{
                  color: '#475569',
                  textDecoration: 'none',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontWeight: 500,
                  transition: 'background-color 0.15s, color 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#16610E';
                  e.currentTarget.style.backgroundColor = '#F0FDF4';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#475569';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      <div
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '2rem 1.5rem 0',
        }}
      >
        {/* ==================================================
            1. HERO / OVERVIEW
            ================================================== */}
        <header
          id="overview"
          style={{
            marginBottom: '3rem',
            paddingBottom: '2.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.25rem 0.75rem',
                backgroundColor: 'var(--ds-color-surface-brand-subtle, #E8F5E5)',
                color: 'var(--ds-theme-brand-primary, #16610E)',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                borderRadius: '9999px',
                textTransform: 'uppercase',
              }}
            >
              Foundation + Core Form Components — Review Candidate
            </span>
            <span
              style={{
                fontSize: '0.8125rem',
                color: 'var(--ds-color-text-secondary, #475569)',
              }}
            >
              Management Evaluation Spec
            </span>
          </div>

          <h1
            style={{
              fontSize: '2.25rem',
              fontWeight: 700,
              color: 'var(--ds-color-text-primary, #0F172A)',
              margin: '0 0 0.5rem 0',
              letterSpacing: '-0.025em',
            }}
          >
            Airdata Design System
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              color: 'var(--ds-color-text-secondary, #475569)',
              margin: '0 0 2rem 0',
              maxWidth: '780px',
              lineHeight: 1.5,
            }}
          >
            Shared UI foundation and accessible core form control architecture for mission-critical Airdata aviation operations.
          </p>

          {/* Compact Summary Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1rem',
            }}
          >
            {[
              {
                title: 'Foundation',
                desc: 'Locked Tier 1 primitives: 4px/8px rhythm, neutral ramp (0–950), Segoe UI scale, and calibrated elevations.',
                tag: 'Phase 01A–01H Locked',
              },
              {
                title: 'Token Architecture',
                desc: '4-tier strict cascade: Primitives → Theme Roles → Semantic Tokens → Component Tokens. Zero hardcoded CSS values.',
                tag: '100% Zero-Hex CSS',
              },
              {
                title: 'Accessibility Contract',
                desc: 'Designed and verified against WCAG accessibility criteria (1.4.3 text ≥ 4.5:1, 1.4.11 boundary ≥ 3:1 via A1, keyboard-first).',
                tag: 'A1 Hardened',
              },
              {
                title: 'Component Suite',
                desc: '9 production controls: Button, IconButton, Input, Textarea, Select, Combobox, Checkbox, Radio, Switch.',
                tag: '02A–02F Complete',
              },
            ].map((card, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      marginBottom: '0.375rem',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A' }}>{card.title}</span>
                    <span
                      style={{
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        color: 'var(--ds-theme-brand-primary, #16610E)',
                        backgroundColor: '#F0FDF4',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        border: '1px solid #DCFCE7',
                      }}
                    >
                      {card.tag}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.45 }}>{card.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Phase 03B Developer Usage Card */}
          <div
            style={{
              marginTop: '1.25rem',
              padding: '1rem 1.25rem',
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--ds-color-border-default, #E2E8F0)',
              borderLeft: '4px solid var(--ds-theme-brand-primary, #16610E)',
              borderRadius: 'var(--ds-theme-radius-md, 8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0F172A' }}>Developer Usage (Phase 03B DX)</span>
                <span
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    color: 'var(--ds-theme-brand-primary, #16610E)',
                    backgroundColor: '#F0FDF4',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    border: '1px solid #DCFCE7',
                  }}
                >
                  NPM-Ready
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                Canonical package imports ready for private registry distribution. Single stylesheet entrypoint.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <code style={{ fontSize: '0.75rem', backgroundColor: '#F1F5F9', padding: '4px 8px', borderRadius: '4px', color: '#0F172A' }}>
                import &#123; Button, DataTable, AircraftIcon &#125; from &apos;@airdata/design-system&apos;;
              </code>
              <code style={{ fontSize: '0.75rem', backgroundColor: '#F1F5F9', padding: '4px 8px', borderRadius: '4px', color: '#0F172A' }}>
                import &apos;@airdata/design-system/styles.css&apos;;
              </code>
            </div>
          </div>
        </header>

        {/* ==================================================
            2. FOUNDATION (MAJOR SPECIFICATION SECTION)
            ================================================== */}
        <section
          id="foundation"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--ds-theme-brand-primary, #16610E)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                Visual System Specification
              </span>
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A', letterSpacing: '-0.02em' }}>
              Foundation
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#475569', maxWidth: '880px', lineHeight: 1.5 }}>
              The authoritative visual primitives driving all Airdata enterprise interfaces. All tokens are locked, mathematically proportional, and rigorously tested against contrast standards.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
            {/* --------------------------------------------------
                A. Color System
                -------------------------------------------------- */}
            <div id="foundation-colors">
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1875rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>
                  A. Color System
                </h3>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                  Curated Airdata brand identities, complete locked neutral ramp, and semantic feedback roles.
                </p>
              </div>

              {/* Sub-group: Airdata Brand */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.75rem' }}>
                  <div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A' }}>AIRDATA BRAND</span>
                    <span style={{ fontSize: '0.75rem', color: '#64748B', marginLeft: '0.5rem' }}>Corporate Green Theme Contract</span>
                  </div>
                  <span style={{ fontSize: '0.6875rem', color: '#16610E', fontWeight: 600, backgroundColor: '#F0FDF4', padding: '2px 8px', borderRadius: '4px' }}>
                    WCAG AAA (7.64:1 on White)
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '1rem',
                  }}
                >
                  {[
                    {
                      role: 'Primary / Action',
                      hex: '#16610E',
                      desc: 'Primary buttons, selected controls, key brand actions',
                      textColor: '#FFFFFF',
                      border: 'none',
                    },
                    {
                      role: 'Primary Hover',
                      hex: '#10470A',
                      desc: 'Hover state for primary action buttons and active controls',
                      textColor: '#FFFFFF',
                      border: 'none',
                    },
                    {
                      role: 'Primary Active',
                      hex: '#0A2E06',
                      desc: 'Pressed and active state for primary action elements',
                      textColor: '#FFFFFF',
                      border: 'none',
                    },
                    {
                      role: 'Brand Subtle',
                      hex: '#E8F5E5',
                      desc: 'Subtle tinted background for badges, active rows, highlights',
                      textColor: '#0F172A',
                      border: '1px solid #C7E7BF',
                    },
                    {
                      role: 'Brand Border',
                      hex: '#77C265',
                      desc: 'Component accent border and subtle brand perimeter',
                      textColor: '#0F172A',
                      border: 'none',
                    },
                    {
                      role: 'On Primary',
                      hex: '#FFFFFF',
                      desc: 'High-contrast text on solid Airdata green surfaces',
                      textColor: '#0F172A',
                      border: '1px solid #CBD5E1',
                    },
                    {
                      role: 'Focus',
                      hex: '#16610E',
                      desc: 'Dedicated 2px keyboard focus ring with 2px offset',
                      textColor: '#FFFFFF',
                      border: 'none',
                    },
                  ].map((swatch, idx) => (
                    <div
                      key={idx}
                      style={{
                        border: '1px solid #E2E8F0',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <div
                        style={{
                          height: '56px',
                          backgroundColor: swatch.hex,
                          border: swatch.border,
                          display: 'flex',
                          alignItems: 'flex-end',
                          padding: '0.375rem 0.625rem',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.6875rem',
                            fontFamily: 'monospace',
                            fontWeight: 600,
                            color: swatch.textColor,
                            backgroundColor: 'rgba(0,0,0,0.2)',
                            padding: '1px 4px',
                            borderRadius: '3px',
                          }}
                        >
                          {swatch.hex}
                        </span>
                      </div>
                      <div style={{ padding: '0.75rem' }}>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                          {swatch.role}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B', lineHeight: 1.35 }}>
                          {swatch.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sub-group: Neutral Scale */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A' }}>LOCKED NEUTRAL SCALE</span>
                    <span style={{ fontSize: '0.75rem', color: '#64748B', marginLeft: '0.5rem' }}>Complete Slate Ramp (0 → 950)</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#475569' }}>
                    12 Precision Swatches
                  </span>
                </div>

                {/* Horizontal Ramp Visual */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
                    gap: '4px',
                    marginBottom: '1.5rem',
                    backgroundColor: '#F8FAFC',
                    padding: '6px',
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  {[
                    { step: '0', hex: '#FFFFFF', border: '1px solid #CBD5E1', dark: true },
                    { step: '50', hex: '#F8FAFC', border: '1px solid #E2E8F0', dark: true },
                    { step: '100', hex: '#F1F5F9', border: 'none', dark: true },
                    { step: '200', hex: '#E2E8F0', border: 'none', dark: true },
                    { step: '300', hex: '#CBD5E1', border: 'none', dark: true },
                    { step: '400', hex: '#94A3B8', border: 'none', dark: true },
                    { step: '500', hex: '#64748B', border: 'none', dark: false },
                    { step: '600', hex: '#475569', border: 'none', dark: false },
                    { step: '700', hex: '#334155', border: 'none', dark: false },
                    { step: '800', hex: '#1E293B', border: 'none', dark: false },
                    { step: '900', hex: '#0F172A', border: 'none', dark: false },
                    { step: '950', hex: '#020617', border: 'none', dark: false },
                  ].map((item) => (
                    <div key={item.step} style={{ textAlign: 'center' }}>
                      <div
                        style={{
                          height: '48px',
                          backgroundColor: item.hex,
                          border: item.border,
                          borderRadius: '4px',
                          marginBottom: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.6875rem',
                          fontFamily: 'monospace',
                          fontWeight: 600,
                          color: item.dark ? '#0F172A' : '#FFFFFF',
                        }}
                      >
                        {item.step}
                      </div>
                      <div style={{ fontSize: '0.6875rem', fontFamily: 'monospace', color: '#64748B' }}>
                        {item.hex}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Key Semantic Mappings Annotations */}
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                  Key Semantic Mappings:
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '0.75rem',
                  }}
                >
                  {[
                    { role: 'Text Primary', token: 'color.neutral.900', hex: '#0F172A', note: '17.85:1 contrast on white canvas' },
                    { role: 'Text Secondary', token: 'color.neutral.600', hex: '#475569', note: '7.58:1 AAA contrast for metadata' },
                    { role: 'Canvas Background', token: 'color.neutral.50', hex: '#F8FAFC', note: 'Subtle app shell background' },
                    { role: 'Surface Card', token: 'color.neutral.0', hex: '#FFFFFF', note: 'Base white elevated panels' },
                    { role: 'Control Border', token: 'color.neutral.500', hex: '#64748B', note: 'Amendment A1: 3.38:1 boundary contrast' },
                    { role: 'Control Hover Border', token: 'color.neutral.600', hex: '#475569', note: 'High emphasis boundary interaction' },
                  ].map((mapItem, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.5rem 0.75rem',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '6px',
                        border: '1px solid #E2E8F0',
                      }}
                    >
                      <div
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '4px',
                          backgroundColor: mapItem.hex,
                          border: mapItem.hex === '#FFFFFF' ? '1px solid #CBD5E1' : 'none',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.75rem', color: '#0F172A' }}>{mapItem.role}</div>
                        <div style={{ fontSize: '0.6875rem', color: '#64748B', display: 'flex', gap: '0.375rem' }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{mapItem.hex}</span>
                          <span>•</span>
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{mapItem.note}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sub-group: Feedback Colors */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.75rem' }}>
                  <div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A' }}>SEMANTIC FEEDBACK ROLES</span>
                    <span style={{ fontSize: '0.75rem', color: '#64748B', marginLeft: '0.5rem' }}>Live Token Implementations (Emerald, Amber, Rose, Sky)</span>
                  </div>
                  <span style={{ fontSize: '0.6875rem', color: '#475569', fontWeight: 500 }}>
                    Calibrated accessible text &amp; background tiers
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: '1rem',
                  }}
                >
                  {[
                    {
                      name: 'Success',
                      family: 'Emerald',
                      defaultHex: '#059669',
                      subtleHex: '#ECFDF5',
                      textHex: '#065F46',
                      borderHex: '#A7F3D0',
                      desc: 'Success icon, confirmation banners, validated inputs (7.29:1 contrast)',
                    },
                    {
                      name: 'Warning',
                      family: 'Amber',
                      defaultHex: '#F59E0B',
                      subtleHex: '#FFFBEB',
                      textHex: '#92400E',
                      borderHex: '#FDE68A',
                      desc: 'Cautionary alerts, pending operations, runway advisories (6.84:1 contrast)',
                    },
                    {
                      name: 'Error',
                      family: 'Rose',
                      defaultHex: '#E11D48',
                      subtleHex: '#FFF1F2',
                      textHex: '#9F1239',
                      borderHex: '#FECDD3',
                      desc: 'Critical alerts, invalid input boundaries, destructive actions (7.30:1 contrast)',
                    },
                    {
                      name: 'Information',
                      family: 'Sky',
                      defaultHex: '#0284C7',
                      subtleHex: '#F0F9FF',
                      textHex: '#075985',
                      borderHex: '#BAE6FD',
                      desc: 'System advisories, informative hints, dispatch guidance (7.09:1 contrast)',
                    },
                  ].map((fb, idx) => (
                    <div
                      key={idx}
                      style={{
                        backgroundColor: fb.subtleHex,
                        border: `1px solid ${fb.borderHex}`,
                        borderRadius: '6px',
                        padding: '1rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span
                            style={{
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              backgroundColor: fb.defaultHex,
                              display: 'inline-block',
                            }}
                          />
                          <span style={{ fontWeight: 600, fontSize: '0.875rem', color: fb.textHex }}>{fb.name}</span>
                        </div>
                        <span style={{ fontSize: '0.6875rem', fontFamily: 'monospace', fontWeight: 600, color: fb.textHex }}>
                          {fb.defaultHex}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.75rem', color: fb.textHex, lineHeight: 1.4, marginBottom: '0.75rem' }}>
                        {fb.desc}
                      </div>

                      <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap', fontSize: '0.6875rem', fontFamily: 'monospace' }}>
                        <span style={{ backgroundColor: '#FFFFFF', padding: '2px 6px', borderRadius: '3px', border: `1px solid ${fb.borderHex}`, color: '#334155' }}>
                          Subtle: {fb.subtleHex}
                        </span>
                        <span style={{ backgroundColor: '#FFFFFF', padding: '2px 6px', borderRadius: '3px', border: `1px solid ${fb.borderHex}`, color: '#334155' }}>
                          Text: {fb.textHex}
                        </span>
                        <span style={{ backgroundColor: '#FFFFFF', padding: '2px 6px', borderRadius: '3px', border: `1px solid ${fb.borderHex}`, color: '#334155' }}>
                          Border: {fb.borderHex}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* --------------------------------------------------
                B. Typography
                -------------------------------------------------- */}
            <div id="foundation-typography">
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1875rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>
                  B. Typography — Segoe UI
                </h3>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                  Enterprise typography stack with explicit support for Vietnamese diacritics and technical aviation telemetry.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.5rem',
                }}
              >
                {/* Font Stacks & Scales Meta */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                    paddingBottom: '1.25rem',
                    borderBottom: '1px solid #F1F5F9',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                      Font Family Stack
                    </div>
                    <code style={{ fontSize: '0.75rem', color: '#0F172A', backgroundColor: '#F8FAFC', padding: '4px 6px', borderRadius: '4px', border: '1px solid #E2E8F0', display: 'block', lineHeight: 1.4 }}>
                      &quot;Segoe UI&quot;, -apple-system, BlinkMacSystemFont, Roboto, &quot;Helvetica Neue&quot;, Arial, sans-serif
                    </code>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                      Locked Weights
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 400, backgroundColor: '#F8FAFC', padding: '3px 8px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>Regular 400</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 500, backgroundColor: '#F8FAFC', padding: '3px 8px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>Medium 500</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, backgroundColor: '#F8FAFC', padding: '3px 8px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>Semibold 600</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#F8FAFC', padding: '3px 8px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>Bold 700</span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                      Size Scale (px / rem)
                    </div>
                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', fontSize: '0.6875rem', fontFamily: 'monospace' }}>
                      {['12', '14', '16', '18', '20', '24', '32', '40', '48'].map((s) => (
                        <span key={s} style={{ backgroundColor: '#F1F5F9', padding: '2px 5px', borderRadius: '3px', color: '#334155' }}>
                          {s}px
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Real Typography Role Specimens Table */}
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                        <th style={{ padding: '0.625rem 0.75rem', fontSize: '0.6875rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Role</th>
                        <th style={{ padding: '0.625rem 0.75rem', fontSize: '0.6875rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Specimen / Airdata Sample</th>
                        <th style={{ padding: '0.625rem 0.75rem', fontSize: '0.6875rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Size</th>
                        <th style={{ padding: '0.625rem 0.75rem', fontSize: '0.6875rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Weight</th>
                        <th style={{ padding: '0.625rem 0.75rem', fontSize: '0.6875rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Line Height</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        {
                          role: 'Display LG',
                          sample: 'FL410 Supersonic Corridor Alpha',
                          size: '48px (3rem)',
                          fontSizeStyle: '48px',
                          weight: 'Bold (700)',
                          weightStyle: 700,
                          lineHeight: '1.25 (tight)',
                          lineHeightStyle: 1.25,
                          isMono: false,
                        },
                        {
                          role: 'Heading XL',
                          sample: 'Air Traffic Control Telemetry Matrix',
                          size: '32px (2rem)',
                          fontSizeStyle: '32px',
                          weight: 'Bold (700)',
                          weightStyle: 700,
                          lineHeight: '1.25 (tight)',
                          lineHeightStyle: 1.25,
                          isMono: false,
                        },
                        {
                          role: 'Heading LG',
                          sample: 'Flight Operations & Dispatch Console',
                          size: '24px (1.5rem)',
                          fontSizeStyle: '24px',
                          weight: 'Semibold (600)',
                          weightStyle: 600,
                          lineHeight: '1.375 (snug)',
                          lineHeightStyle: 1.375,
                          isMono: false,
                        },
                        {
                          role: 'Heading MD',
                          sample: 'Runway Surface Condition Advisory',
                          size: '20px (1.25rem)',
                          fontSizeStyle: '20px',
                          weight: 'Semibold (600)',
                          weightStyle: 600,
                          lineHeight: '1.375 (snug)',
                          lineHeightStyle: 1.375,
                          isMono: false,
                        },
                        {
                          role: 'Heading SM',
                          sample: 'Pre-Flight Verification Protocol',
                          size: '16px (1rem)',
                          fontSizeStyle: '16px',
                          weight: 'Semibold (600)',
                          weightStyle: 600,
                          lineHeight: '1.375 (snug)',
                          lineHeightStyle: 1.375,
                          isMono: false,
                        },
                        {
                          role: 'Body LG',
                          sample: 'Airdata enterprise platform connects trans-regional flight plans with automated ground slot allocation.',
                          size: '18px (1.125rem)',
                          fontSizeStyle: '18px',
                          weight: 'Regular (400)',
                          weightStyle: 400,
                          lineHeight: '1.625 (relaxed)',
                          lineHeightStyle: 1.625,
                          isMono: false,
                        },
                        {
                          role: 'Body MD',
                          sample: 'Aircraft dispatched with alternate fuel reserves calculated for standard 45-minute holding pattern at Da Nang.',
                          size: '16px (1rem)',
                          fontSizeStyle: '16px',
                          weight: 'Regular (400)',
                          weightStyle: 400,
                          lineHeight: '1.5 (normal)',
                          lineHeightStyle: 1.5,
                          isMono: false,
                        },
                        {
                          role: 'Body SM',
                          sample: 'All passengers boarded, cargo weight envelope confirmed within permissible center-of-gravity limits.',
                          size: '14px (0.875rem)',
                          fontSizeStyle: '14px',
                          weight: 'Regular (400)',
                          weightStyle: 400,
                          lineHeight: '1.5 (normal)',
                          lineHeightStyle: 1.5,
                          isMono: false,
                        },
                        {
                          role: 'Label LG',
                          sample: 'Primary Flight Identifier',
                          size: '16px (1rem)',
                          fontSizeStyle: '16px',
                          weight: 'Medium (500)',
                          weightStyle: 500,
                          lineHeight: '1.25 (tight)',
                          lineHeightStyle: 1.25,
                          isMono: false,
                        },
                        {
                          role: 'Label MD',
                          sample: 'Assigned Departure Runway',
                          size: '14px (0.875rem)',
                          fontSizeStyle: '14px',
                          weight: 'Medium (500)',
                          weightStyle: 500,
                          lineHeight: '1.25 (tight)',
                          lineHeightStyle: 1.25,
                          isMono: false,
                        },
                        {
                          role: 'Label SM',
                          sample: 'ICAO Transponder Code',
                          size: '12px (0.75rem)',
                          fontSizeStyle: '12px',
                          weight: 'Medium (500)',
                          weightStyle: 500,
                          lineHeight: '1.25 (tight)',
                          lineHeightStyle: 1.25,
                          isMono: false,
                        },
                        {
                          role: 'Caption',
                          sample: 'Last radar ping received 14 seconds ago via ADS-B Out ground receiver.',
                          size: '12px (0.75rem)',
                          fontSizeStyle: '12px',
                          weight: 'Regular (400)',
                          weightStyle: 400,
                          lineHeight: '1.5 (normal)',
                          lineHeightStyle: 1.5,
                          isMono: false,
                        },
                        {
                          role: 'Code',
                          sample: 'VN214 / SGN-HAN / ALT: FL360 / SPD: M0.82',
                          size: '14px (0.875rem)',
                          fontSizeStyle: '14px',
                          weight: 'Regular (400)',
                          weightStyle: 400,
                          lineHeight: '1.5 (normal)',
                          lineHeightStyle: 1.5,
                          isMono: true,
                        },
                      ].map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '0.75rem', fontWeight: 600, fontSize: '0.8125rem', color: '#0F172A', whiteSpace: 'nowrap' }}>
                            {item.role}
                          </td>
                          <td style={{ padding: '0.75rem' }}>
                            <span
                              style={{
                                fontSize: item.fontSizeStyle,
                                fontWeight: item.weightStyle,
                                lineHeight: item.lineHeightStyle,
                                fontFamily: item.isMono ? "'SFMono-Regular', Consolas, Menlo, monospace" : 'inherit',
                                color: '#0F172A',
                                display: 'block',
                              }}
                            >
                              {item.sample}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem', fontSize: '0.75rem', fontFamily: 'monospace', color: '#475569', whiteSpace: 'nowrap' }}>
                            {item.size}
                          </td>
                          <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: '#475569', whiteSpace: 'nowrap' }}>
                            {item.weight}
                          </td>
                          <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: '#475569', whiteSpace: 'nowrap' }}>
                            {item.lineHeight}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* --------------------------------------------------
                C. Spacing System
                -------------------------------------------------- */}
            <div id="foundation-spacing">
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1875rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>
                  C. Spacing System
                </h3>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                  Locked 4px primary rhythm with 2px optical exception for micro-alignments.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #F1F5F9', flexWrap: 'wrap' }}>
                  <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', padding: '0.5rem 1rem', borderRadius: '6px' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.8125rem', color: '#16610E' }}>4px Primary Rhythm:</span>
                    <span style={{ fontSize: '0.8125rem', color: '#15803D', marginLeft: '0.375rem' }}>
                      All component padding, form gaps, and layout margins strictly adhere to 4px multiples.
                    </span>
                  </div>
                  <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', padding: '0.5rem 1rem', borderRadius: '6px' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.8125rem', color: '#92400E' }}>2px Optical Exception:</span>
                    <span style={{ fontSize: '0.8125rem', color: '#B45309', marginLeft: '0.375rem' }}>
                      Reserved exclusively for hairline offsets, badge margins, and icon nudging. Prohibited for macro layout.
                    </span>
                  </div>
                </div>

                {/* Proportional Bars Visual */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {[
                    { token: 'space.0', px: 0, rem: '0rem', note: 'Explicit zero / reset' },
                    { token: 'space.2', px: 2, rem: '0.125rem', note: 'Optical micro-spacing exception' },
                    { token: 'space.4', px: 4, rem: '0.25rem', note: 'Micro gap, tight icon-text clearance' },
                    { token: 'space.8', px: 8, rem: '0.5rem', note: 'Compact gap, dense cell padding' },
                    { token: 'space.12', px: 12, rem: '0.75rem', note: 'Medium gap, form group stack' },
                    { token: 'space.16', px: 16, rem: '1rem', note: 'Base layout spacing unit, standard control padding' },
                    { token: 'space.20', px: 20, rem: '1.25rem', note: 'Comfortable component padding, dialog stack' },
                    { token: 'space.24', px: 24, rem: '1.5rem', note: 'Standard card & panel padding' },
                    { token: 'space.32', px: 32, rem: '2rem', note: 'Section spacing, modal container padding' },
                    { token: 'space.40', px: 40, rem: '2.5rem', note: 'Major section separation' },
                    { token: 'space.48', px: 48, rem: '3rem', note: 'Page gutters, large section dividers' },
                    { token: 'space.64', px: 64, rem: '4rem', note: 'Layout block spacing' },
                    { token: 'space.80', px: 80, rem: '5rem', note: 'Expansive dashboard spacing' },
                    { token: 'space.96', px: 96, rem: '6rem', note: 'Maximum page layout breathing room' },
                  ].map((s) => (
                    <div
                      key={s.token}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '120px 70px 1fr 280px',
                        alignItems: 'center',
                        gap: '1rem',
                        fontSize: '0.75rem',
                        padding: '3px 0',
                      }}
                    >
                      <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0F172A' }}>{s.token}</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>{s.px}px</span>
                      <div style={{ backgroundColor: '#F1F5F9', height: '18px', borderRadius: '3px', position: 'relative', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${Math.min(100, (s.px / 96) * 100)}%`,
                            backgroundColor: s.px === 2 ? '#F59E0B' : 'var(--ds-theme-brand-primary, #16610E)',
                            borderRadius: '2px',
                          }}
                        />
                      </div>
                      <span style={{ color: '#64748B', fontSize: '0.6875rem' }}>{s.note}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* --------------------------------------------------
                D. Radius
                -------------------------------------------------- */}
            <div id="foundation-radius">
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1875rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>
                  D. Radius
                </h3>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                  Corner geometry primitives and semantic theme mappings from square to full pill curvature.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.5rem',
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
                  {[
                    { role: 'None', token: 'radius.0', value: '0px', desc: 'Square edges, full-bleed containers' },
                    { role: 'Small', token: 'radius.4', value: '4px', desc: 'Compact badges, tags, inner chips' },
                    { role: 'Medium (Std)', token: 'radius.8', value: '8px', desc: 'Standard controls: Input, Button, Select, Card', isPrimary: true },
                    { role: 'Large', token: 'radius.12', value: '12px', desc: 'Modals, floating popovers, drawers' },
                    { role: 'Full', token: 'radius.full', value: '9999px', desc: 'Pill badges, switch track, avatars' },
                  ].map((rad, idx) => (
                    <div
                      key={idx}
                      style={{
                        border: rad.isPrimary ? '2px solid #16610E' : '1px solid #E2E8F0',
                        borderRadius: rad.value,
                        padding: '1.25rem',
                        backgroundColor: rad.isPrimary ? '#F0FDF4' : '#F8FAFC',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: '56px',
                          height: '56px',
                          backgroundColor: '#FFFFFF',
                          border: '2px solid #64748B',
                          borderRadius: rad.value,
                          marginBottom: '0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: '#0F172A',
                        }}
                      >
                        {rad.value}
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: rad.isPrimary ? '#16610E' : '#0F172A', marginBottom: '0.25rem' }}>
                        {rad.role}
                      </div>
                      <div style={{ fontSize: '0.6875rem', fontFamily: 'monospace', color: '#64748B', marginBottom: '0.375rem' }}>
                        {rad.token}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', lineHeight: 1.35 }}>
                        {rad.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* --------------------------------------------------
                E. Elevation
                -------------------------------------------------- */}
            <div id="foundation-elevation">
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1875rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>
                  E. Elevation
                </h3>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                  Restrained multi-layered depth tokens calculated using neutral-900 rgba(15, 23, 42, *) light absorption.
                </p>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: '1.25rem',
                }}
              >
                {[
                  {
                    role: 'None',
                    token: 'shadow.0',
                    shadowVal: 'none',
                    usage: 'Flat base surfaces, unraised cards, canvas dividers',
                    border: '1px solid #CBD5E1',
                  },
                  {
                    role: 'Low',
                    token: 'shadow.1',
                    shadowVal: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)',
                    usage: 'Low — subtle cards, sticky headers, table rows',
                    border: '1px solid #E2E8F0',
                  },
                  {
                    role: 'Medium',
                    token: 'shadow.2',
                    shadowVal: '0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)',
                    usage: 'Medium — dropdown / floating surfaces, popovers',
                    border: '1px solid #E2E8F0',
                  },
                  {
                    role: 'High',
                    token: 'shadow.3',
                    shadowVal: '0 16px 24px -4px rgba(15, 23, 42, 0.10), 0 4px 8px -2px rgba(15, 23, 42, 0.06)',
                    usage: 'High — stronger overlay separation, modal dialogs',
                    border: '1px solid #E2E8F0',
                  },
                ].map((elev, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: elev.border,
                      borderRadius: 'var(--ds-theme-radius-md, 8px)',
                      padding: '1.5rem',
                      boxShadow: elev.shadowVal,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minHeight: '160px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A' }}>{elev.role}</span>
                        <span style={{ fontSize: '0.6875rem', fontFamily: 'monospace', color: '#64748B' }}>{elev.token}</span>
                      </div>
                      <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8125rem', color: '#475569', lineHeight: 1.45 }}>
                        {elev.usage}
                      </p>
                    </div>
                    <div style={{ marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid #F1F5F9', fontSize: '0.6875rem', color: '#94A3B8', fontFamily: 'monospace' }}>
                      {elev.shadowVal === 'none' ? 'box-shadow: none' : 'rgba(15, 23, 42, *)'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* --------------------------------------------------
                F. Responsive Foundation
                -------------------------------------------------- */}
            <div id="foundation-responsive">
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1875rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>
                  F. Responsive Foundation
                </h3>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                  Macro viewport thresholds, responsive page gutters, grid columns, and container constraints.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.5rem',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '1.5rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Viewports &amp; Breakpoints
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0', borderBottom: '1px solid #F1F5F9' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>Base (Narrow)</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>0px – 767px</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0', borderBottom: '1px solid #F1F5F9' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>md (Medium)</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>768px (48em)</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>lg (Large)</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>1024px (64em)</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Gutters &amp; Grid Columns
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0', borderBottom: '1px solid #F1F5F9' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>Base Layout</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>4 cols / 16px gap / 16px gutter</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0', borderBottom: '1px solid #F1F5F9' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>md Layout</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>8 cols / 20px gap / 24px gutter</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>lg Layout</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>12 cols / 24px gap / 32px gutter</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Container Constraints
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0', borderBottom: '1px solid #F1F5F9' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>Fluid</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>100% full-bleed</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0', borderBottom: '1px solid #F1F5F9' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>Constrained</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>80rem (1280px)</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0' }}>
                      <span style={{ fontWeight: 600, color: '#334155' }}>Readable</span>
                      <span style={{ fontFamily: 'monospace', color: '#64748B' }}>65ch optimal body</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            3. DESIGN TOKEN ARCHITECTURE
            ================================================== */}
        <section
          id="architecture"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
              Design Token Architecture
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748B', maxWidth: '800px' }}>
              Four-tier cascade ensures strict brand isolation, zero code duplication, and multi-theme adaptability without touching component implementations.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--ds-color-border-default, #E2E8F0)',
              borderRadius: 'var(--ds-theme-radius-md, 8px)',
              padding: '2rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                maxWidth: '680px',
                margin: '0 auto',
              }}
            >
              {[
                {
                  tier: '1. Primitive Token',
                  token: 'brand.airdata.green',
                  value: '#16610E',
                  desc: 'Raw unchanging corporate identity color asset',
                  color: '#16610E',
                  bg: '#F8FAFC',
                },
                {
                  tier: '2. Theme / Brand Role',
                  token: 'theme.brand.primary',
                  value: '{brand.airdata.green}',
                  desc: 'Swappable brand contract allowing multi-theme switching (Core vs Airdata)',
                  color: '#16610E',
                  bg: '#F0FDF4',
                },
                {
                  tier: '3. Semantic Token',
                  token: 'color.action.primary.default',
                  value: '{theme.brand.primary}',
                  desc: 'Purpose-driven contract for interactive primary triggers',
                  color: '#16610E',
                  bg: '#F8FAFC',
                },
                {
                  tier: '4. Component Token',
                  token: 'component.button.primary.background.default',
                  value: '{color.action.primary.default}',
                  desc: 'Component-scoped rule consumed by Button.css (100% zero-hex CSS)',
                  color: '#16610E',
                  bg: '#F0FDF4',
                },
              ].map((step, idx) => (
                <React.Fragment key={idx}>
                  <div
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      padding: '1rem 1.25rem',
                      backgroundColor: step.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {step.tier}
                      </div>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0F172A', fontFamily: 'monospace', margin: '2px 0' }}>
                        {step.token}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{step.desc}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontFamily: 'monospace',
                          fontWeight: 600,
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          color: '#0F172A',
                          display: 'inline-block',
                        }}
                      >
                        {step.value}
                      </span>
                    </div>
                  </div>

                  {idx < 3 && (
                    <div style={{ textAlign: 'center', color: '#16610E', fontWeight: 700, fontSize: '1.25rem', lineHeight: '1rem' }}>
                      ↓
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* ==================================================
            4. CORE COMPONENTS
            ================================================== */}
        <section
          id="components"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
              Core Components
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748B' }}>
              Real production controls rendered in standard enterprise Medium (40px) geometry.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {/* Action Group: Buttons & IconButtons */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.25rem',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0F172A', marginBottom: '1rem' }}>
                Action Controls (Button &amp; IconButton)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
                <Button variant="primary">Dispatch Flight</Button>
                <Button variant="secondary">View Schedule</Button>
                <Button variant="subtle">Filter</Button>
                <Button variant="danger">Cancel</Button>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid #F1F5F9' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748B', marginRight: '0.25rem' }}>Icon Actions:</span>
                <IconButton
                  aria-label="Refresh telemetry feed"
                  variant="secondary"
                  icon={
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
                    </svg>
                  }
                />
                <IconButton
                  aria-label="System settings"
                  variant="subtle"
                  icon={
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                  }
                />
                <Button variant="secondary" loading={true}>Updating</Button>
              </div>
            </div>

            {/* Input & Textarea */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0F172A' }}>Text Entry (Input &amp; Textarea)</div>
              <Input
                label="Call Sign Identifier"
                defaultValue="HVN-214"
                helperText="ICAO 3-letter airline code with flight number"
              />
              <Textarea
                label="Weather Advisory Briefing"
                defaultValue="Severe turbulence reported FL320 vicinity Da Nang FIR."
                resize="none"
              />
            </div>

            {/* Selection Controls */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0F172A' }}>Selection Controls</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                <Checkbox label="Pre-flight checklist verified" defaultChecked />
                <Checkbox label="Runway surface condition contaminated" />
              </div>
              <div style={{ paddingTop: '0.75rem', borderTop: '1px solid #F1F5F9' }}>
                <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', gap: '1.5rem' }}>
                  <legend style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>
                    Flight Protocol
                  </legend>
                  <Radio name="protocol" value="ifr" label="IFR (Instrument)" defaultChecked />
                  <Radio name="protocol" value="vfr" label="VFR (Visual)" />
                </fieldset>
              </div>
              <div style={{ paddingTop: '0.75rem', borderTop: '1px solid #F1F5F9' }}>
                <Switch label="Automatic ADS-B Out Telemetry Broadcast" defaultChecked />
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            5. INTEGRATED ENTERPRISE FORM
            ================================================== */}
        <section
          id="form-example"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
              Integrated Enterprise Form
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748B' }}>
              Coherent production form demonstrating component alignment, accessibility labels, and server serialization.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--ds-color-border-default, #E2E8F0)',
              borderRadius: 'var(--ds-theme-radius-md, 8px)',
              padding: '2rem',
              maxWidth: '820px',
              boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #F1F5F9' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>Flight Operation Configuration</h3>
                <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Standard dispatch profile for regional commercial routes</span>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#E8F5E5',
                  color: '#16610E',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                }}
              >
                Profile Active
              </span>
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                <Input
                  label="Flight Route Identifier"
                  name="flightNumber"
                  defaultValue="VN-214"
                  required
                  helperText="Required format: XX-000"
                />
                <Select
                  label="Aircraft Model"
                  name="aircraft"
                  defaultValue="B789"
                  required
                >
                  <option value="B789">Boeing 787-9 Dreamliner</option>
                  <option value="A359">Airbus A350-900 XWB</option>
                  <option value="A321">Airbus A321neo</option>
                  <option value="ATR72">ATR 72-600 Turboprop</option>
                </Select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                <Select
                  label="Departure Airport"
                  name="departure"
                  defaultValue="HAN"
                  required
                >
                  <option value="HAN">Nội Bài International (HAN) — Hà Nội</option>
                  <option value="SGN">Tân Sơn Nhất International (SGN) — TP. Hồ Chí Minh</option>
                  <option value="DAD">Đà Nẵng International (DAD) — Đà Nẵng</option>
                </Select>

                <Combobox
                  label="Destination Airport"
                  name="destination"
                  options={VIETNAM_AIRPORTS}
                  defaultValue="SGN"
                  required
                  helperText="Searchable custom listbox with keyboard navigation"
                />
              </div>

              <div>
                <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', gap: '2rem' }}>
                  <legend style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#0F172A' }}>
                    Operation Schedule Type
                  </legend>
                  <Radio name="opType" value="scheduled" label="Commercial Scheduled" defaultChecked />
                  <Radio name="opType" value="charter" label="Special Charter" />
                  <Radio name="opType" value="cargo" label="Dedicated Cargo" />
                </fieldset>
              </div>

              <Textarea
                label="Operational Dispatch Notes"
                name="dispatchNotes"
                defaultValue="Standard payload configuration. Alternate airport confirmed: DAD. Fuel reserve calculated for 45 min hold."
                helperText="Enter any special passenger, ATC, or NOTAM instructions."
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '0.5rem' }}>
                <Checkbox
                  label="Mandatory weight and balance envelope acknowledged"
                  name="weightAcknowledged"
                  defaultChecked
                />
                <Switch
                  label="Enable automatic real-time slot synchronization"
                  name="autoSync"
                  defaultChecked
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                  paddingTop: '1.25rem',
                  borderTop: '1px solid var(--ds-color-border-default, #E2E8F0)',
                }}
              >
                <Button type="button" variant="secondary" onClick={() => setFormSubmitted(false)}>
                  Reset Form
                </Button>
                <Button type="submit" variant="primary">
                  Save Flight Configuration
                </Button>
              </div>
            </form>

            {formSubmitted && submittedData && (
              <div
                style={{
                  marginTop: '1.5rem',
                  padding: '1rem',
                  backgroundColor: '#F0FDF4',
                  border: '1px solid #BBF7D0',
                  borderRadius: '6px',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#16610E', marginBottom: '0.25rem' }}>
                  ✓ Configuration Serialized Successfully
                </div>
                <div style={{ fontSize: '0.75rem', color: '#15803D' }}>
                  Form submitted with Flight: <strong>{submittedData.flightNumber}</strong> | Departure:{' '}
                  <strong>{submittedData.departure}</strong> | Destination: <strong>{submittedData.destination}</strong> |
                  Aircraft: <strong>{submittedData.aircraft}</strong>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ==================================================
            6. STATES
            ================================================== */}
        <section
          id="states"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
              Component State Model
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748B' }}>
              Coherent visual representation across interactive, disabled, and validation states.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--ds-color-border-default, #E2E8F0)',
              borderRadius: 'var(--ds-theme-radius-md, 8px)',
              padding: '1.5rem',
              overflowX: 'auto',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                  <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>State</th>
                  <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>Button</th>
                  <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>Input / Text Entry</th>
                  <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>Selection (Checkbox / Switch)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600, fontSize: '0.8125rem', color: '#0F172A' }}>Default / Resting</td>
                  <td style={{ padding: '0.875rem 1rem' }}><Button variant="secondary" size="sm">Secondary</Button></td>
                  <td style={{ padding: '0.875rem 1rem' }}><Input size="sm" defaultValue="Standard resting value" aria-label="Default input" /></td>
                  <td style={{ padding: '0.875rem 1rem' }}><Checkbox size="sm" label="Off state" /></td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600, fontSize: '0.8125rem', color: '#0F172A' }}>Selected / Checked</td>
                  <td style={{ padding: '0.875rem 1rem' }}><Button variant="primary" size="sm">Primary Selected</Button></td>
                  <td style={{ padding: '0.875rem 1rem' }}><Input size="sm" defaultValue="Active committed value" aria-label="Committed input" /></td>
                  <td style={{ padding: '0.875rem 1rem' }}><Checkbox size="sm" label="Checked state" defaultChecked /></td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600, fontSize: '0.8125rem', color: '#0F172A' }}>Invalid / Error</td>
                  <td style={{ padding: '0.875rem 1rem' }}><Button variant="danger" size="sm">Critical Alert</Button></td>
                  <td style={{ padding: '0.875rem 1rem' }}><Input size="sm" defaultValue="ERR_CODE" invalid errorMessage="Required field missing" aria-label="Invalid input" /></td>
                  <td style={{ padding: '0.875rem 1rem' }}><Checkbox size="sm" label="Required acknowledgment" invalid /></td>
                </tr>
                <tr>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600, fontSize: '0.8125rem', color: '#0F172A' }}>Disabled</td>
                  <td style={{ padding: '0.875rem 1rem' }}><Button variant="secondary" size="sm" disabled>Unavailable</Button></td>
                  <td style={{ padding: '0.875rem 1rem' }}><Input size="sm" defaultValue="Readonly telemetry" disabled aria-label="Disabled input" /></td>
                  <td style={{ padding: '0.875rem 1rem' }}><Switch size="sm" label="Locked feature" disabled /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ==================================================
            7. COMBOBOX DEMO
            ================================================== */}
        <section
          id="combobox"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
              Production Combobox Demonstration
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748B' }}>
              Full Phase 02F custom popup combobox featuring diacritic-aware Vietnamese airport filtering, ARIA 1.2 listbox semantics, and keyboard navigation.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--ds-color-border-default, #E2E8F0)',
              borderRadius: 'var(--ds-theme-radius-md, 8px)',
              padding: '2rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '2.5rem',
              boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
            }}
          >
            <div>
              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--ds-theme-brand-primary, #16610E)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Interactive Instance
                </span>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: '0.25rem 0 1rem 0' }}>
                  Try typing <em>&ldquo;Da Nang&rdquo;</em>, <em>&ldquo;Hà Nội&rdquo;</em>, or airport codes like <em>&ldquo;SGN&rdquo;</em>. Use ArrowUp/ArrowDown to navigate and Enter to select.
                </p>
              </div>

              <Combobox
                label="Select Hub / Alternate Airport"
                options={VIETNAM_AIRPORTS}
                value={selectedAirport}
                onValueChange={(val) => setSelectedAirport(val)}
                placeholder="Type airport name or 3-letter IATA code..."
                helperText="Sub-string match supports Vietnamese diacritics and Unicode NFC"
              />

              <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Quick Select:</span>
                {['HAN', 'DAD', 'SGN', 'PQC'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedAirport(code)}
                    style={{
                      padding: '2px 8px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: selectedAirport === code ? '#16610E' : '#F1F5F9',
                      color: selectedAirport === code ? '#FFFFFF' : '#334155',
                      border: '1px solid #CBD5E1',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '1.25rem', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0F172A', marginBottom: '0.75rem' }}>
                Runtime State Inspection
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Controlled Value:</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#16610E' }}>
                    {selectedAirport ? `"${selectedAirport}"` : 'undefined'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Resolved Option:</span>
                  <span style={{ fontWeight: 500, color: '#0F172A' }}>
                    {VIETNAM_AIRPORTS.find((a) => a.value === selectedAirport)?.label || 'None'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>ARIA Pattern:</span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#334155' }}>
                    WAI-ARIA 1.2 Combobox
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Active Descendant:</span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#334155' }}>
                    Dynamic (#opt-*)
                  </span>
                </div>
              </div>

              <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #E2E8F0', fontSize: '0.75rem', color: '#64748B', lineHeight: 1.45 }}>
                <strong>Enterprise Feature:</strong> The popup automatically measures viewport boundaries and flips upward when rendered near the bottom margin. Form serialization reliably mirrors authoritative selection.
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            8. FEEDBACK & STATUS COMPONENTS (PHASE 02G)
            ================================================== */}
        <section
          id="feedback-status"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'inline-block', fontSize: '0.75rem', fontWeight: 600, color: '#16610E', backgroundColor: '#E8F5E5', padding: '2px 8px', borderRadius: '9999px', marginBottom: '0.5rem' }}>
              Phase 02G Production Components
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
              Feedback &amp; Status Components
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748B' }}>
              Compact indicators, contextual alerts, indeterminate spinners, and determinate progress bars consuming semantic feedback tokens.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {/* Badge Card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '1rem', color: '#0F172A' }}>Badge</div>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                Non-interactive status chips across subtle, solid, and outline appearances.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                <Badge variant="neutral" appearance="subtle">Draft</Badge>
                <Badge variant="brand" appearance="subtle">Airdata VIP</Badge>
                <Badge variant="success" appearance="subtle">On Time</Badge>
                <Badge variant="warning" appearance="subtle">ATC Delay</Badge>
                <Badge variant="error" appearance="subtle">Grounded</Badge>
                <Badge variant="info" appearance="subtle">Radar Active</Badge>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                <Badge variant="brand" appearance="solid" size="sm">Solid sm</Badge>
                <Badge variant="success" appearance="solid" size="sm">Cleared</Badge>
                <Badge variant="warning" appearance="solid" size="sm">Advisory</Badge>
                <Badge variant="error" appearance="solid" size="sm">Alert</Badge>
                <Badge variant="brand" appearance="outline" size="sm">Outline sm</Badge>
              </div>
            </div>

            {/* Spinner Card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '1rem', color: '#0F172A' }}>Spinner</div>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                Accessible indeterminate loaders with polite live regions and static reduced-motion posture.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '0.5rem 0' }}>
                <div style={{ textAlign: 'center' }}>
                  <Spinner size="sm" />
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>sm (16px)</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <Spinner size="md" />
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>md (24px)</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <Spinner size="lg" />
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>lg (36px)</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Spinner size="sm" aria-hidden="true" />
                  <span style={{ fontSize: '0.8125rem', color: '#475569' }}>Syncing telemetry stream...</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Spinner size="sm" label="Screen reader only status feed" />
                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>(Accessible live region: screen-reader announced)</span>
                </div>
              </div>
            </div>

            {/* Progress Card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                gridColumn: '1 / -1',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '1rem', color: '#0F172A' }}>Progress</div>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                Determinate progress bars with ARIA progressbar semantics, safe value clamping, and label binding.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                <Progress label="Aircraft Refueling" value={78} max={100} showValue variant="brand" size="md" />
                <Progress label="Pre-Flight Diagnostics" value={100} max={100} showValue variant="success" size="md" />
                <Progress label="Baggage Loading" value={42} max={100} showValue variant="warning" size="md" />
                <Progress label="Hydraulic Deviation" value={92} max={100} showValue variant="error" size="md" />
              </div>
            </div>

            {/* Alert Card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                gridColumn: '1 / -1',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '1rem', color: '#0F172A' }}>Alert</div>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B' }}>
                Inline contextual feedback with automatic role selection (role="alert" for error, role="status" for non-urgent).
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Alert
                  variant="info"
                  title="Runway 25L CAT III ILS Calibration in Progress"
                  action={<Button variant="secondary" size="sm">View NOTAM</Button>}
                  dismissible
                  onDismiss={() => {}}
                >
                  Surface maintenance in progress until 14:00 UTC. Expect potential radar separation adjustments for arriving traffic on Sector East.
                </Alert>

                <Alert
                  variant="warning"
                  title="Wind Shear Advisory"
                  dismissible
                  onDismiss={() => {}}
                >
                  Approach Corridor South experiencing 28kt crosswinds. Moderate turbulence reported below 3,000 ft.
                </Alert>

                <Alert
                  variant="success"
                  title="Flight Plan Approved"
                >
                  Optimum FL340 cruise profile authorized by Air Traffic Operations.
                </Alert>

                <Alert
                  variant="error"
                  title="Telemetry Uplink Disconnected"
                  action={<Button variant="secondary" size="sm">Retry Connection</Button>}
                >
                  Real-time ADS-B transponder uplink lost for Sector 04. Re-establishing secure satellite handshake...
                </Alert>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            9. NAVIGATION COMPONENTS (Phase 02H)
            ================================================== */}
        <section
          id="navigation"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#16610E',
                display: 'block',
                marginBottom: '0.25rem',
              }}
            >
              Component Family 02H
            </span>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
              Navigation Components
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748B' }}>
              WAI-ARIA compliant hierarchical breadcrumbs, compound underline tabs, and deterministic dataset pagination.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {/* Breadcrumb Showcase */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.5rem',
                boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A', marginBottom: '0.25rem' }}>
                Breadcrumb
              </div>
              <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.8125rem', color: '#64748B' }}>
                Semantic hierarchical location tracking with aria-current="page".
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Breadcrumb aria-label="Flight operation path">
                  <BreadcrumbItem href="#airdata">Airdata</BreadcrumbItem>
                  <BreadcrumbItem href="#flight-ops">Flight Ops</BreadcrumbItem>
                  <BreadcrumbItem href="#fir">VVNB FIR</BreadcrumbItem>
                  <BreadcrumbItem current>Sector 04 Control</BreadcrumbItem>
                </Breadcrumb>

                <div style={{ fontSize: '0.75rem', color: '#64748B', backgroundColor: '#F8FAFC', padding: '8px 12px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                  Current page is non-interactive with 17.85:1 AAA contrast and bold Segoe UI typography.
                </div>
              </div>
            </div>

            {/* Tabs Showcase */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.5rem',
                boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A', marginBottom: '0.25rem' }}>
                Tabs (Compound Underline)
              </div>
              <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.8125rem', color: '#64748B' }}>
                WAI-ARIA roving tabindex with Airdata green (#16610E) active indicator.
              </p>

              <Tabs defaultValue="radar" orientation="horizontal" size="sm">
                <TabsList aria-label="Airport radar feeds">
                  <TabsTrigger value="radar">Live Radar</TabsTrigger>
                  <TabsTrigger value="routes">Corridors</TabsTrigger>
                  <TabsTrigger value="weather">METAR/TAF</TabsTrigger>
                  <TabsTrigger value="secure" disabled>Tactical (Off)</TabsTrigger>
                </TabsList>
                <TabsPanel value="radar">
                  <div style={{ fontSize: '0.8125rem', color: '#475569', paddingTop: '0.5rem' }}>
                    14 active aircraft in terminal area. Secondary surveillance transponders synchronized.
                  </div>
                </TabsPanel>
                <TabsPanel value="routes">
                  <div style={{ fontSize: '0.8125rem', color: '#475569', paddingTop: '0.5rem' }}>
                    Airways W1, W2, and A202 operational with standard separation minimums.
                  </div>
                </TabsPanel>
                <TabsPanel value="weather">
                  <div style={{ fontSize: '0.8125rem', color: '#475569', paddingTop: '0.5rem' }}>
                    VVNB 300800Z 12004MPS 9999 FEW020 28/22 Q1012 NOSIG.
                  </div>
                </TabsPanel>
              </Tabs>
            </div>

            {/* Pagination Showcase */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                borderRadius: 'var(--ds-theme-radius-md, 8px)',
                padding: '1.5rem',
                boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
                gridColumn: '1 / -1',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A' }}>
                    Pagination (Deterministic Page Range)
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: '#64748B' }}>
                    36px touch targets, accessible prev/next labels, zero layout jump, and solid Airdata brand active state.
                  </div>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#16610E', fontWeight: 600, backgroundColor: '#E8F5E5', padding: '4px 10px', borderRadius: '9999px' }}>
                  Interactive: Page {reviewNavPage} of 10
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem 0' }}>
                <Pagination
                  page={reviewNavPage}
                  totalPages={10}
                  onPageChange={(p) => setReviewNavPage(p)}
                  aria-label="Review showcase pagination"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            10. ACCESSIBILITY / PRINCIPLES
            ================================================== */}
        <section
          id="accessibility"
          style={{
            marginBottom: '4rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--ds-color-border-default, #E2E8F0)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
              Accessibility &amp; System Principles
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748B' }}>
              Four engineering pillars governing the design system contract.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {[
              {
                title: 'Keyboard Accessible',
                desc: 'Every control is 100% operable via physical keyboard with standard Tab order, Space/Enter activation, and Escape popup dismissal.',
              },
              {
                title: 'WCAG Verification',
                desc: 'Designed and verified against WCAG accessibility criteria. Control boundaries meet 1.4.11 non-text contrast (≥ 3:1 via Amendment A1). Text and labels achieve ≥ 4.5:1 against canvas.',
              },
              {
                title: 'Consistent Focus Rings',
                desc: 'Standardized 2px solid corporate green focus indicator with 2px offset, eliminating custom per-component focus drift.',
              },
              {
                title: 'Semantic Token Cascade',
                desc: 'Zero hardcoded hex values in component CSS. All dimensions, radii, durations, and colors resolve strictly to design tokens.',
              },
            ].map((principle, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--ds-color-border-default, #E2E8F0)',
                  borderRadius: 'var(--ds-theme-radius-md, 8px)',
                  padding: '1.25rem',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#0F172A', marginBottom: '0.5rem' }}>
                  {principle.title}
                </div>
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5 }}>
                  {principle.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================
            8b. DATA DISPLAY / TABLE
            ================================================== */}
        <section
          id="table"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--ds-color-border-default, #E2E8F0)',
            borderRadius: 'var(--ds-theme-radius-md, 8px)',
            padding: '1.75rem',
            boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0, color: '#0F172A' }}>
                Data Display / Table
              </h2>
              <Badge variant="success" size="sm" appearance="subtle">Phase 02J Verified</Badge>
            </div>
            <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
              Hybrid architecture: native HTML Table primitive and generic DataTable composition with sorting, row selection, loading skeletons, and pagination.
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Interactive Controls Bar */}
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', padding: '0.75rem 1rem', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>Interactive Controls:</span>
              <Button
                variant={tableLoading ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setTableLoading(!tableLoading)}
              >
                {tableLoading ? 'Loading: ON' : 'Toggle Loading'}
              </Button>
              <Button
                variant={tableEmpty ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setTableEmpty(!tableEmpty)}
              >
                {tableEmpty ? 'Empty: ON' : 'Toggle Empty State'}
              </Button>
              <span style={{ fontSize: '0.75rem', color: '#64748B', marginLeft: 'auto' }}>
                Selected: <strong>{tableSelectedIds.length}</strong> / 4 máy bay khả dụng
              </span>
            </div>

            {/* Production DataTable Specimen */}
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.5rem' }}>
                DataTable Composition (Sortable + Multi-Row Selection + Pagination)
              </div>
              <DataTable
                data={tableEmpty ? [] : REVIEW_FLEET_DATA}
                columns={REVIEW_FLEET_COLUMNS}
                getRowId={(row) => row.id}
                selectable={true}
                isRowSelectable={(row) => row.status === 'active'}
                selectedRowIds={tableSelectedIds}
                onSelectedRowIdsChange={setTableSelectedIds}
                sorting={tableSorting}
                onSortingChange={setTableSorting}
                loading={tableLoading}
                loadingRows={4}
                hoverable={true}
                striped={true}
                scrollableRegion={true}
                caption="Phi đội tàu bay thương mại trực tuyến"
                page={tablePage}
                pageSize={2}
                totalItems={tableEmpty ? 0 : 5}
                onPageChange={setTablePage}
                emptyState="Không có tàu bay nào phù hợp với bộ lọc hiện tại."
              />
            </div>

            {/* Semantic Table Primitive Specimen */}
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.5rem' }}>
                Semantic Table Primitive (Native HTML Table + Compact Density)
              </div>
              <TableContainer scrollableRegion={true} aria-label="Bảng phân cấp đường cất hạ cánh">
                <Table size="sm" density="compact" striped={true} hoverable={true}>
                  <TableHeader>
                    <TableRow>
                      <TableHead scope="col">Mã ICAO</TableHead>
                      <TableHead scope="col">Tên sân bay</TableHead>
                      <TableHead scope="col" align="end">Đường băng</TableHead>
                      <TableHead scope="col" align="end">Năng lực phục vụ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell><strong>VVNB</strong></TableCell>
                      <TableCell>Nội Bài International (Hà Nội)</TableCell>
                      <TableCell align="end">11L/29R, 11R/29L</TableCell>
                      <TableCell align="end">30 tr lượt/năm</TableCell>
                    </TableRow>
                    <TableRow selected={true}>
                      <TableCell><strong>VVTS</strong></TableCell>
                      <TableCell>Tân Sơn Nhất International (TP. Hồ Chí Minh)</TableCell>
                      <TableCell align="end">07L/25R, 07R/25L</TableCell>
                      <TableCell align="end">40 tr lượt/năm</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><strong>VVDN</strong></TableCell>
                      <TableCell>Đà Nẵng International (Đà Nẵng)</TableCell>
                      <TableCell align="end">17L/35R, 17R/35L</TableCell>
                      <TableCell align="end">15 tr lượt/năm</TableCell>
                    </TableRow>
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={2}>Tổng 3 cụm cảng quốc tế trọng điểm</TableCell>
                      <TableCell colSpan={2} align="end">85 tr lượt hành khách/năm</TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </TableContainer>
            </div>
          </div>
        </section>

        {/* ==================================================
            9. ICONOGRAPHY SYSTEM (PHASE 03A)
            ================================================== */}
        <section
          id="iconography"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--ds-color-border-default, #E2E8F0)',
            borderRadius: 'var(--ds-theme-radius-md, 8px)',
            padding: '1.75rem',
            boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>9. Iconography System</h2>
              <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
                Canonical 24×24 grid, 2px rounded outline, hybrid signature architecture with controlled Airdata brand green accent layer.
              </span>
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                backgroundColor: '#F0FDF4',
                color: '#16610E',
                border: '1px solid #BBF7D0',
                padding: '4px 10px',
                borderRadius: '9999px',
              }}
            >
              Phase 03A Production
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {/* Core Mono Set */}
            <div style={{ padding: '1rem', border: '1px solid #E2E8F0', borderRadius: '6px', backgroundColor: '#F8FAFC' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.75rem' }}>
                Core Mono Utility Set (currentColor)
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <HomeIcon size="lg" title="Home" />
                <SearchIcon size="lg" title="Search" />
                <UserIcon size="lg" title="User" />
                <SettingsIcon size="lg" title="Settings" />
                <CalendarIcon size="lg" title="Calendar" />
                <BellIcon size="lg" title="Notifications" />
              </div>
            </div>

            {/* Signature Set & Accent */}
            <div style={{ padding: '1rem', border: '1px solid #E2E8F0', borderRadius: '6px', backgroundColor: '#F8FAFC' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.75rem' }}>
                Airdata Signature Aviation Icons (Controlled Accent)
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <AircraftIcon size="lg" accent={true} title="Aircraft fleet" />
                <AirportIcon size="lg" accent={true} title="Airport operations" />
                <RouteIcon size="lg" accent={true} title="Airway route" />
                <MapIcon size="lg" accent={true} title="Sectional chart" />
                <RadarIcon size="lg" accent={true} title="ATC radar" />
                <FlightAnalyticsIcon size="lg" accent={true} title="Flight telemetry" />
              </div>
            </div>

            {/* Sizing Ramp */}
            <div style={{ padding: '1rem', border: '1px solid #E2E8F0', borderRadius: '6px', backgroundColor: '#F8FAFC' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.75rem' }}>
                Canonical Sizing Ramp
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ textAlign: 'center' }}><AircraftIcon size="xs" accent /><div style={{ fontSize: '0.6875rem', color: '#64748B' }}>12px</div></div>
                <div style={{ textAlign: 'center' }}><AircraftIcon size="sm" accent /><div style={{ fontSize: '0.6875rem', color: '#64748B' }}>16px</div></div>
                <div style={{ textAlign: 'center' }}><AircraftIcon size="md" accent /><div style={{ fontSize: '0.6875rem', color: '#64748B' }}>20px</div></div>
                <div style={{ textAlign: 'center' }}><AircraftIcon size="lg" accent /><div style={{ fontSize: '0.6875rem', color: '#64748B' }}>24px</div></div>
                <div style={{ textAlign: 'center' }}><AircraftIcon size="xl" accent /><div style={{ fontSize: '0.6875rem', color: '#64748B' }}>32px</div></div>
              </div>
            </div>

            {/* Semantic Tones */}
            <div style={{ padding: '1rem', border: '1px solid #E2E8F0', borderRadius: '6px', backgroundColor: '#F8FAFC' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.75rem' }}>
                Semantic Tones & Feedback
              </div>
              <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <SuccessIcon size="md" tone="success" title="Success" />
                <WarningIcon size="md" tone="warning" title="Warning" />
                <ErrorIcon size="md" tone="error" title="Error" />
                <InfoIcon size="md" tone="info" title="Info" />
                <AircraftIcon size="md" tone="brand" title="Brand Tone" />
                <AircraftIcon size="md" tone="muted" title="Muted Tone" />
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            9B. FIGMA FOUNDATIONS SYNC (PHASE 04A)
            ================================================== */}
        <section
          id="figma-sync"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--ds-color-border-default, #E2E8F0)',
            borderLeft: '4px solid var(--ds-theme-brand-primary, #16610E)',
            borderRadius: 'var(--ds-theme-radius-md, 8px)',
            padding: '1.5rem',
            marginBottom: '2rem',
            boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ds-theme-brand-primary, #16610E)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Figma Bridge Architecture
              </span>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0.25rem 0 0', color: '#0F172A' }}>
                Figma Foundations Sync (Phase 04A)
              </h2>
            </div>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                backgroundColor: '#F0FDF4',
                color: '#16610E',
                border: '1px solid #BBF7D0',
                padding: '3px 8px',
                borderRadius: '9999px',
              }}
            >
              Phase 04A Verified
            </span>
          </div>

          <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: '#475569', lineHeight: 1.5 }}>
            Deterministic bridge from code design tokens to Figma variables and styles. <strong>Code is the Single Source of Truth</strong>.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.75rem',
            }}
          >
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Token Cascade</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>Primitives → Theme → Semantic</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px' }}>3 Collections · Multi-tier alias integrity</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Figma Variables</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>337 Variables</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px' }}>165 Primitives · 12 Theme · 160 Semantic</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Styles &amp; Layout</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>13 Text · 4 Effect Styles</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px' }}>Locked Segoe UI · Multi-layer shadows</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Modes &amp; Status</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>Light · Dark (Provisional)</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px' }}>Single mode primitives &amp; theme</div>
            </div>
          </div>
        </section>

        {/* ==================================================
            9C. FIGMA COMPONENTS SYNC (PHASE 04B)
            ================================================== */}
        <section
          id="figma-components-sync"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--ds-color-border-default, #E2E8F0)',
            borderLeft: '4px solid var(--ds-theme-brand-primary, #16610E)',
            borderRadius: 'var(--ds-theme-radius-md, 8px)',
            padding: '1.5rem',
            marginBottom: '2rem',
            boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ds-theme-brand-primary, #16610E)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Figma Bridge Architecture
              </span>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0.25rem 0 0', color: '#0F172A' }}>
                Figma Components Sync (Phase 04B)
              </h2>
            </div>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                backgroundColor: '#F0FDF4',
                color: '#16610E',
                border: '1px solid #BBF7D0',
                padding: '3px 8px',
                borderRadius: '9999px',
              }}
            >
              Phase 04B Verified
            </span>
          </div>

          <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: '#475569', lineHeight: 1.5 }}>
            Deterministic component mapping layer connecting production React component APIs, TypeScript contracts, and design tokens to Figma component sets. <strong>Code remains Single Source of Truth</strong>.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.75rem',
            }}
          >
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Foundations Locked</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>01A–01H + 04A Baseline</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px' }}>3 Collections · 13 Text &amp; 4 Effect styles</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Component Mappings</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>23 Scoped Components</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px' }}>Controlled variant sets &amp; structural comps</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Property Model</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>6 Figma Property Types</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px' }}>Variant, Boolean, Text, Swap · Zero fake props</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Token Bindings</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>687 Token Bindings</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px' }}>Layer &amp; style bindings strictly preserved</div>
            </div>
          </div>
        </section>

        {/* ==================================================
            10. RELEASE READINESS (PHASE 05A)
            ================================================== */}
        <section
          id="release-readiness"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--ds-color-border-default, #E2E8F0)',
            borderLeft: '4px solid var(--ds-theme-brand-primary, #16610E)',
            borderRadius: 'var(--ds-theme-radius-md, 8px)',
            padding: '1.25rem 1.5rem',
            marginBottom: '2rem',
            boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <h2 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: 0, color: '#0F172A' }}>
                Release Readiness
              </h2>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  backgroundColor: '#F1F5F9',
                  color: '#0F172A',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  border: '1px solid #CBD5E1',
                }}
              >
                v0.1.0
              </span>
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  backgroundColor: '#EFF6FF',
                  color: '#1D4ED8',
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  border: '1px solid #BFDBFE',
                }}
              >
                Candidate
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#F0FDF4',
                  color: '#16610E',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #DCFCE7',
                }}
              >
                ✓ Tests PASS
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#F0FDF4',
                  color: '#16610E',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #DCFCE7',
                }}
              >
                ✓ Figma Sync PASS
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#F0FDF4',
                  color: '#16610E',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #DCFCE7',
                }}
              >
                ✓ Package Ready
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#FFFBEB',
                  color: '#B45309',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #FDE68A',
                }}
              >
                ⏳ Publishing Pending
              </span>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.45 }}>
            Deterministic candidate artifact generated and verified (SHA-256 integrity checked). CommonJS package contract, 23 component families, 27 icons, and locked Figma sync scaffolds. Not yet published to npm or tagged in git.
          </p>
        </section>

        {/* ==================================================
            10b. FINAL HANDOFF & GOVERNANCE (PHASE 05B)
            ================================================== */}
        <section
          id="handoff"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--ds-color-border-default, #E2E8F0)',
            borderLeft: '4px solid var(--ds-theme-brand-primary, #16610E)',
            borderRadius: 'var(--ds-theme-radius-md, 8px)',
            padding: '1.25rem 1.5rem',
            marginBottom: '2rem',
            boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <h2 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: 0, color: '#0F172A' }}>
                Final Handoff &amp; Documentation
              </h2>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  backgroundColor: '#F0FDF4',
                  color: '#16610E',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  border: '1px solid #BBF7D0',
                }}
              >
                Phase 05B
              </span>
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  backgroundColor: '#EFF6FF',
                  color: '#1D4ED8',
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  border: '1px solid #BFDBFE',
                }}
              >
                9 Guides Verified
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#F0FDF4',
                  color: '#16610E',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #DCFCE7',
                }}
              >
                ✓ 171/171 Handoff Checks PASS
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#EFF6FF',
                  color: '#1D4ED8',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #BFDBFE',
                }}
              >
                ℹ Governance Framework — Proposed
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#F8FAFC',
                  color: '#334155',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  border: '1px solid #E2E8F0',
                }}
              >
                ℹ Local Tarball Distribution
              </span>
            </div>
          </div>

          <p style={{ margin: '0 0 1rem 0', fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.45 }}>
            Comprehensive source-grounded documentation suite established in <code style={{ backgroundColor: '#F1F5F9', padding: '1px 4px', borderRadius: '3px', color: '#0F172A' }}>handoff/</code>. Truthful to CommonJS runtime, 23 component families, 27 icons, Segoe UI typography, and strict density constraints (<code style={{ backgroundColor: '#F1F5F9', padding: '1px 4px', borderRadius: '3px', color: '#0F172A' }}>compact</code> | <code style={{ backgroundColor: '#F1F5F9', padding: '1px 4px', borderRadius: '3px', color: '#0F172A' }}>comfortable</code>).
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.875rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                👨‍💻 Developer Onboarding
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.125rem', fontSize: '0.75rem', color: '#475569', lineHeight: 1.5 }}>
                <li>Local tarball workflow (<code style={{ fontSize: '0.6875rem' }}>airdata-design-system-0.1.0.tgz</code>)</li>
                <li>Import package-root <code style={{ fontSize: '0.6875rem' }}>@airdata/design-system/styles.css</code></li>
                <li>React 18.3.1 / Next.js 14.2.15 / TypeScript 5.6.2</li>
                <li>SSR hydration &amp; client boundary requirements documented</li>
              </ul>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.875rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                🎨 Designer Onboarding
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.125rem', fontSize: '0.75rem', color: '#475569', lineHeight: 1.5 }}>
                <li>3 Collections: Primitives (165), Theme (12), Semantic (160 across 2 modes = 337 unique vars)</li>
                <li>13 Segoe UI Text Styles, 4 Elevation Effect Styles (514 manifest items total)</li>
                <li>Figma Team Library: NOT_PERFORMED (local plugin scaffold available, runtime unverified)</li>
                <li>Variant ceiling enforced (&le; 165 variants); canonical docs at root <code style={{ fontSize: '0.6875rem' }}>handoff/</code></li>
              </ul>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.875rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0F172A', marginBottom: '0.25rem' }}>
                ⚖️ 8-Stage Governance Lifecycle
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.125rem', fontSize: '0.75rem', color: '#475569', lineHeight: 1.5 }}>
                <li>Proposal &rarr; Design Review &rarr; Implementation &rarr; QA Audit (26 Pipeline Commands)</li>
                <li>Documentation &rarr; Approval &rarr; Semantic Versioning &rarr; Release</li>
                <li>Git strategy: <code style={{ fontSize: '0.6875rem' }}>phase/*</code> branches, verified merge to <code style={{ fontSize: '0.6875rem' }}>main</code></li>
                <li>Tags created only after explicit management authorization</li>
              </ul>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.375rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid #F1F5F9',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748B', marginRight: '0.25rem' }}>
              Handoff Suite:
            </span>
            {[
              'README.md',
              'architecture.md',
              'developer-onboarding.md',
              'designer-onboarding.md',
              'component-catalog.md',
              'governance.md',
              'troubleshooting.md',
              'handoff-checklist.md',
              'glossary.md',
            ].map((doc, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '0.6875rem',
                  fontFamily: 'monospace',
                  backgroundColor: '#F1F5F9',
                  color: '#334155',
                  padding: '2px 6px',
                  borderRadius: '3px',
                  border: '1px solid #E2E8F0',
                }}
              >
                {doc}
              </span>
            ))}
          </div>
        </section>

        {/* ==================================================
            11. CURRENT STATUS / ROADMAP
            ================================================== */}
        <section
          id="status"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--ds-color-border-default, #E2E8F0)',
            borderRadius: 'var(--ds-theme-radius-md, 8px)',
            padding: '1.75rem',
            boxShadow: 'var(--ds-theme-elevation-low, 0 1px 3px rgba(15,23,42,0.06))',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: '#0F172A' }}>Current Engineering Status</h2>
              <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Verified milestones and next roadmap phase</span>
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                backgroundColor: '#F0FDF4',
                color: '#16610E',
                border: '1px solid #BBF7D0',
                padding: '4px 10px',
                borderRadius: '9999px',
              }}
            >
              16 Systems &amp; Milestones Integrated
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
            {[
              '01A–01H Foundations',
              '02A Architecture',
              '02B Button & IconButton',
              '02C Input & Textarea',
              '02D Checkbox / Radio / Switch',
              'A1 Control Contrast Amendment',
              '02E Select',
              '02F Combobox / Autocomplete',
              '02G Feedback & Status',
              '02H Navigation Components',
              '02I Overlay Components',
              '02J Data Display / Table',
              '03A Iconography System',
              '03B DX & Distribution',
              '04A Figma Foundations',
              '04B Figma Components Sync',
              '05A Release Readiness',
              '05B Final Handoff & Governance',
            ].map((milestone, idx) => (
              <span
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  backgroundColor: '#F8FAFC',
                  color: '#334155',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: '1px solid #E2E8F0',
                }}
              >
                <span style={{ color: '#16610E', fontWeight: 700 }}>✓</span>
                {milestone}
              </span>
            ))}
          </div>

          <div
            style={{
              paddingTop: '1rem',
              borderTop: '1px solid #F1F5F9',
              fontSize: '0.875rem',
              color: '#475569',
            }}
          >
            <strong>Status:</strong> Phase 05B Final Handoff complete; complete 9-document onboarding, architecture, catalog, and governance suite verified; ready for final review.
          </div>
        </section>
      </div>
    </div>
  );
}
