import * as React from 'react';
import { BookingScreen } from './BookingScreen';
import { AccountingScreen } from './AccountingScreen';
import { DatePickerShowcase } from './DatePickerShowcase';
import { LibraryShowcase } from './LibraryShowcase';

export function App() {
  const getInitialTab = (): 'booking' | 'accounting' | 'datepicker' | 'showcase' => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('tab');
      if (p === 'accounting') return 'accounting';
      if (p === 'datepicker') return 'datepicker';
      if (p === 'showcase') return 'showcase';
    }
    return 'booking';
  };

  const getInitialViewport = (): number | 'fluid' => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('viewport');
      if (p === '1024') return 1024;
      if (p === 'fluid') return 'fluid';
    }
    return 1440;
  };

  const getInitialDataState = (): 'populated' | 'loading' | 'empty' | 'all' => {
    if (typeof window !== 'undefined') {
      const s = new URLSearchParams(window.location.search).get('state');
      if (s === 'loading' || s === 'empty' || s === 'all') return s;
    }
    return 'populated';
  };

  const isCanvasMode = typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'canvas';

  const [activeTab, setActiveTab] = React.useState<'booking' | 'accounting' | 'datepicker' | 'showcase'>(getInitialTab);
  const [viewportWidth, setViewportWidth] = React.useState<number | 'fluid'>(getInitialViewport);
  const [dataState, setDataState] = React.useState<'populated' | 'loading' | 'empty' | 'all'>(getInitialDataState);

  // If in canvas capture mode, render ONLY the screen canvas with exact dimensions and no surrounding UI
  if (isCanvasMode) {
    const width = viewportWidth === 1024 ? 1024 : 1440;
    return (
      <div
        id="canvas-capture-root"
        style={{
          width: `${width}px`,
          height: '1264px',
          overflow: 'hidden',
          backgroundColor: '#F8FAFC',
          margin: 0,
          padding: 0,
        }}
      >
        {activeTab === 'booking' && (
          <BookingScreen
            dataState="all"
            targetWidth={width}
            isCanvasMode={true}
          />
        )}
        {activeTab === 'accounting' && (
          <AccountingScreen
            dataState="all"
            targetWidth={width}
            isCanvasMode={true}
          />
        )}
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#EEF2F6', display: 'flex', flexDirection: 'column' }}>
      {/* Top Demo Navigation Bar */}
      <header
        style={{
          backgroundColor: '#1E293B',
          color: '#FFFFFF',
          padding: '12px 24px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          position: 'sticky',
          top: 0,
          zIndex: 9999,
        }}
      >
        <div
          style={{
            maxWidth: '1600px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          {/* Brand Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                backgroundColor: '#16610E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '18px',
              }}
            >
              A
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '-0.01em' }}>
                Airdata Design System
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                React Production Screens Demo & DatePicker Runtime
              </div>
            </div>
          </div>

          {/* Screen Tabs */}
          <div style={{ display: 'flex', gap: '6px', backgroundColor: '#0F172A', padding: '4px', borderRadius: '6px' }}>
            <button
              type="button"
              id="tab-booking"
              onClick={() => setActiveTab('booking')}
              style={{
                padding: '6px 14px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: activeTab === 'booking' ? 600 : 400,
                backgroundColor: activeTab === 'booking' ? '#16610E' : 'transparent',
                color: '#FFFFFF',
                transition: 'background-color 120ms ease',
              }}
            >
              Đặt chỗ & Vé
            </button>

            <button
              type="button"
              id="tab-accounting"
              onClick={() => setActiveTab('accounting')}
              style={{
                padding: '6px 14px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: activeTab === 'accounting' ? 600 : 400,
                backgroundColor: activeTab === 'accounting' ? '#16610E' : 'transparent',
                color: '#FFFFFF',
                transition: 'background-color 120ms ease',
              }}
            >
              Hóa đơn & Kế toán
            </button>

            <button
              type="button"
              id="tab-datepicker"
              onClick={() => setActiveTab('datepicker')}
              style={{
                padding: '6px 14px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: activeTab === 'datepicker' ? 600 : 400,
                backgroundColor: activeTab === 'datepicker' ? '#16610E' : 'transparent',
                color: '#FFFFFF',
                transition: 'background-color 120ms ease',
              }}
            >
              DatePicker Showcase
            </button>

            <button
              type="button"
              id="tab-showcase"
              onClick={() => setActiveTab('showcase')}
              style={{
                padding: '6px 14px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: activeTab === 'showcase' ? 600 : 400,
                backgroundColor: activeTab === 'showcase' ? '#16610E' : 'transparent',
                color: '#FFFFFF',
                transition: 'background-color 120ms ease',
              }}
            >
              Library Showcase
            </button>
          </div>

          {/* Controls: Viewport & State */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Viewport Width Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '12px', color: '#94A3B8' }}>Viewport:</span>
              <button
                type="button"
                id="btn-viewport-1440"
                onClick={() => setViewportWidth(1440)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: '1px solid ' + (viewportWidth === 1440 ? '#16610E' : '#334155'),
                  backgroundColor: viewportWidth === 1440 ? '#16610E' : '#1E293B',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                1440px
              </button>

              <button
                type="button"
                id="btn-viewport-1024"
                onClick={() => setViewportWidth(1024)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: '1px solid ' + (viewportWidth === 1024 ? '#16610E' : '#334155'),
                  backgroundColor: viewportWidth === 1024 ? '#16610E' : '#1E293B',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                1024px
              </button>

              <button
                type="button"
                id="btn-viewport-fluid"
                onClick={() => setViewportWidth('fluid')}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: '1px solid ' + (viewportWidth === 'fluid' ? '#16610E' : '#334155'),
                  backgroundColor: viewportWidth === 'fluid' ? '#16610E' : '#1E293B',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                Fluid
              </button>
            </div>

            {/* Data State Toggle */}
            {activeTab !== 'datepicker' && activeTab !== 'showcase' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: '#94A3B8' }}>Data State:</span>
                <select
                  id="select-data-state"
                  value={dataState}
                  onChange={(e) => setDataState(e.target.value as 'populated' | 'loading' | 'empty' | 'all')}
                  style={{
                    backgroundColor: '#0F172A',
                    color: '#FFFFFF',
                    border: '1px solid #334155',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <option value="populated">Đầy đủ (Populated)</option>
                  <option value="all">Figma Canvas (3 trạng thái)</option>
                  <option value="loading">Đang tải (Loading)</option>
                  <option value="empty">Trống (Empty)</option>
                </select>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area with Viewport Frame Simulator */}
      <main style={{ flex: 1, padding: '32px 16px', display: 'flex', justifyContent: 'center' }}>
        <div
          id="viewport-simulator-container"
          style={{
            width: viewportWidth === 'fluid' ? '100%' : `${viewportWidth}px`,
            maxWidth: '100%',
            transition: 'width 200ms ease',
          }}
        >
          {activeTab === 'booking' && (
            <BookingScreen
              dataState={dataState}
              targetWidth={viewportWidth === 'fluid' ? 1440 : viewportWidth}
            />
          )}

          {activeTab === 'accounting' && (
            <AccountingScreen
              dataState={dataState}
              targetWidth={viewportWidth === 'fluid' ? 1440 : viewportWidth}
            />
          )}

          {activeTab === 'datepicker' && <DatePickerShowcase />}

          {activeTab === 'showcase' && <LibraryShowcase />}
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid #CBD5E1',
          padding: '16px',
          textAlign: 'center',
          fontSize: '13px',
          color: '#64748B',
          backgroundColor: '#FFFFFF',
        }}
      >
        Airdata Design System · Phase v1 Runtime Verification · Package @airdata/design-system v0.1.0
      </footer>
    </div>
  );
}
