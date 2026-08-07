import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Settings } from 'react-native-pulsar';

export type HapticsContextValue = {
  hapticsEnabled: boolean;
  setHapticsEnabled: (enabled: boolean) => void;
};

const HapticsContext = createContext<HapticsContextValue | null>(null);

// for this demo, we always want sound off, so we can get the feel of the
// haptics alone
Settings.enableSound(false);

/**
 * Holds the global "Enable Haptics" preference. This is (intentionally)
 * held in-memory and doesn't persist between app restarts
 */
export function HapticsProvider({ children }: { children: ReactNode }) {
  const [hapticsEnabled, setHapticsEnabled] = useState(false);

  useEffect(() => {
    Settings.enableHaptics(hapticsEnabled);
  }, [hapticsEnabled]);

  const value = useMemo(() => ({ hapticsEnabled, setHapticsEnabled }), [hapticsEnabled]);

  return <HapticsContext.Provider value={value}>{children}</HapticsContext.Provider>;
}

export function useHaptics(): HapticsContextValue {
  const context = useContext(HapticsContext);

  if (context === null) {
    throw new Error('useHaptics must be used inside a <HapticsProvider>');
  }

  return context;
}
