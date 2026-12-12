'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}

function TabsDataDriven({ tabs, activeId, onChange, className, ariaLabel = 'Onglets' }: TabsProps) {
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const generatedId = React.useId();
  const activeIndex = Math.max(0, tabs.findIndex((tab) => tab.id === activeId));
  const activeTab = tabs[activeIndex];

  const moveFocus = (nextIndex: number) => {
    if (!tabs.length) return;
    const clampedIndex = (nextIndex + tabs.length) % tabs.length;
    const nextTab = tabs[clampedIndex];
    if (!nextTab || nextTab.disabled) {
      const direction = nextIndex > activeIndex ? 1 : -1;
      moveFocus(clampedIndex + direction);
      return;
    }
    onChange(nextTab.id);
    tabRefs.current[clampedIndex]?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveFocus(index + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveFocus(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      const firstIndex = tabs.findIndex((tab) => !tab.disabled);
      if (firstIndex >= 0) moveFocus(firstIndex);
    } else if (event.key === 'End') {
      event.preventDefault();
      const lastIndex = tabs.map((tab, tabIndex) => (!tab.disabled ? tabIndex : -1)).filter((tabIndex) => tabIndex >= 0).pop();
      if (lastIndex !== undefined) moveFocus(lastIndex);
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <div className="flex gap-1 overflow-x-auto border-b border-border" role="tablist" aria-label={ariaLabel}>
        {tabs.map((tab, index) => {
          const isSelected = tab.id === activeId;
          const panelId = `${generatedId}-panel-${tab.id}`;
          const tabId = `${generatedId}-tab-${tab.id}`;
          return (
            <button
              key={tab.id}
              id={tabId}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              disabled={tab.disabled}
              aria-selected={isSelected}
              aria-controls={isSelected ? panelId : undefined}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => !tab.disabled && onChange(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'whitespace-nowrap rounded-t-lg border-b-2 border-transparent px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-brand-50/70 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:hover:bg-brand-900/40 dark:hover:text-brand-100',
                isSelected && 'border-primary bg-brand-50/70 font-semibold text-primary dark:bg-brand-900/30',
                tab.disabled && 'cursor-not-allowed opacity-50',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {activeTab && !activeTab.disabled && (
        <div
          id={`${generatedId}-panel-${activeTab.id}`}
          role="tabpanel"
          aria-labelledby={`${generatedId}-tab-${activeTab.id}`}
          tabIndex={0}
          className="outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {activeTab.content}
        </div>
      )}
    </div>
  );
}

// --- APIale Radix (Tabs/TabsList/TabsTrigger/TabsContent), utilisée par bilan/[id] ---
interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

export interface TabsRootProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function Tabs({ value, defaultValue, onValueChange, children, className }: TabsRootProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? '');
  const currentValue = value ?? internalValue;
  const setValue = React.useCallback(
    (next: string) => {
      if (value === undefined) setInternalValue(next);
      onValueChange?.(next);
    },
    [value, onValueChange]
  );
  return (
    <TabsContext.Provider value={{ value: currentValue, setValue }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="tablist" className={cn('inline-flex items-center gap-1 border-b border-border', className)}>
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  disabled,
  className,
}: {
  value: string;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const context = React.useContext(TabsContext);
  const isSelected = context?.value === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isSelected}
      disabled={disabled}
      onClick={() => context?.setValue(value)}
      className={cn(
        'whitespace-nowrap rounded-t-lg border-b-2 border-transparent px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-brand-50/70 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-brand-900/40 dark:hover:text-brand-100',
        isSelected && 'border-primary bg-brand-50/70 font-semibold text-primary dark:bg-brand-900/30',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
    >
      {children}
    </button>
  );
}

export function TabsContent({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  const context = React.useContext(TabsContext);
  if (context?.value !== value) return null;
  return (
    <div role="tabpanel" className={cn('outline-none', className)}>
      {children}
    </div>
  );
}

export { TabsDataDriven };
