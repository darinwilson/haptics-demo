import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type HapticsContextValue = {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
};

const HapticsContext = createContext<HapticsContextValue | null>(null);

/**
 * Holds the global "Enable Haptics" preference.
 *
 * Deliberately in-memory only: the toggle starts off on every app load so the
 * demo always begins from the no-haptics baseline.
 */
export function HapticsProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);

  const value = useMemo(() => ({ enabled, setEnabled }), [enabled]);

  return <HapticsContext.Provider value={value}>{children}</HapticsContext.Provider>;
}

export function useHaptics(): HapticsContextValue {
  const context = useContext(HapticsContext);

  if (context === null) {
    throw new Error('useHaptics must be used inside a <HapticsProvider>');
  }

  return context;
}
