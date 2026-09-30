'use client';

import * as React from 'react';
import clsx from 'clsx';
import { TabsTriggerProps } from './Tabs.types';
import { useTabsContext } from './TabsContext';

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  function TabsTrigger(
    {
      value,
      disabled = false,
      icon,
      children,
      className,
      onClick,
      onKeyDown,
      ...rest
    },
    forwardedRef
  ) {
    const {
      value: activeValue,
      setValue,
      focusedValue,
      orientation,
      activationMode,
      size,
      registerTab,
      unregisterTab,
      getTabTriggerId,
      getTabPanelId,
    } = useTabsContext();

    const isSelected = activeValue === value;
    const isFocused = focusedValue === value;

    // Roving tabindex:
    // In manual mode, focusedValue has tabIndex=0 (falling back to isSelected if focusedValue is not yet set).
    // In automatic mode, isSelected has tabIndex=0.
    const effectiveFocused = focusedValue || activeValue;
    const hasTabIndexZero = activationMode === 'manual'
      ? (effectiveFocused ? value === effectiveFocused : isSelected)
      : isSelected;
    const tabIndex = disabled ? -1 : hasTabIndexZero ? 0 : -1;

    const triggerId = getTabTriggerId(value);
    const panelId = getTabPanelId(value);

    const buttonRef = React.useRef<HTMLButtonElement | null>(null);

    const handleRef = (node: HTMLButtonElement | null) => {
      buttonRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        (forwardedRef as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      }
    };

    React.useEffect(() => {
      registerTab({ value, disabled, element: buttonRef.current });
      return () => {
        unregisterTab(value);
      };
    }, [value, disabled, registerTab, unregisterTab]);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || disabled) return;
      setValue(value);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;

      if (activationMode === 'manual' && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        setValue(value);
      }
    };

    return (
      <button
        ref={handleRef}
        type="button"
        role="tab"
        id={triggerId}
        aria-selected={isSelected}
        aria-controls={panelId}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        tabIndex={tabIndex}
        data-value={value}
        className={clsx(
          'ds-tabs__trigger',
          `ds-tabs__trigger--${orientation}`,
          `ds-tabs__trigger--${size}`,
          isSelected && 'ds-tabs__trigger--active',
          className
        )}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {icon && (
          <span className="ds-tabs__trigger-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="ds-tabs__trigger-label">{children}</span>
      </button>
    );
  }
);

TabsTrigger.displayName = 'TabsTrigger';
