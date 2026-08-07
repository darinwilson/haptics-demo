import { StyleSheet, Switch } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useHaptics } from '@/state/haptics';

/**
 * The global haptics switch. Rendered by <Screen>, so it appears in the same
 * place on every screen in the app.
 */
export function HapticsToggle() {
  const { hapticsEnabled, setHapticsEnabled } = useHaptics();

  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <ThemedText>Enable Haptics</ThemedText>
      <Switch
        value={hapticsEnabled}
        onValueChange={setHapticsEnabled}
        accessibilityLabel="Enable Haptics"
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
});
