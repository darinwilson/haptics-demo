import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

/**
 * The classic counter demo. Three deliberate, separate actions — increment,
 * decrement, reset — each a natural home for a different haptic later.
 */
export default function CounterScreen() {
  const [count, setCount] = useState<number>(0);

  // Haptic seam: increment (light impact), plus a milestone pulse every 10.
  function incrementCount() {
    const next = count + 1;
    setCount(next);
  }

  // Haptic seam: decrement (lighter than increment).
  function decrementCount() {
    setCount(count - 1);
  }

  // Haptic seam: reset (heavier — it throws work away).
  function resetCount() {
    setCount(0);
  }

  return (
    <Screen>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.display}>
          <ThemedText
            style={styles.count}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.3}
            accessibilityLabel={`Count ${count}`}
          >
            {count}
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.row}>
          <CounterButton label="−" accessibilityLabel="Decrement" onPress={decrementCount} />
          <CounterButton label="+" accessibilityLabel="Increment" onPress={incrementCount} />
        </ThemedView>

        <CounterButton label="Reset" accessibilityLabel="Reset" onPress={resetCount} small />
      </ThemedView>
    </Screen>
  );
}

type CounterButtonProps = {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  /** Shorter, smaller-typed variant used for Reset. */
  small?: boolean;
};

function CounterButton({ label, accessibilityLabel, onPress, small = false }: CounterButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.button,
        small ? styles.buttonSmall : styles.buttonLarge,
        pressed && styles.pressed,
      ]}
    >
      <ThemedView type="backgroundElement" style={styles.buttonFill}>
        <ThemedText style={small ? styles.buttonLabelSmall : styles.buttonLabel}>
          {label}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: Spacing.three,
  },
  display: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontSize: 120,
    // Must be set explicitly: ThemedText's `default` type applies lineHeight 24,
    // which would otherwise clip the digits to an unreadable sliver.
    lineHeight: 132,
    fontWeight: 700,
    // Fixed-width digits keep the number from jittering as it changes (iOS).
    fontVariant: ['tabular-nums'],
  },
  row: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: Spacing.three,
  },
  button: {
    borderRadius: Spacing.four,
    overflow: 'hidden',
  },
  buttonLarge: {
    flex: 1,
    // Comfortably past the 44pt minimum for repeated tapping.
    height: 96,
  },
  buttonSmall: {
    alignSelf: 'stretch',
    height: 56,
  },
  buttonFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    fontSize: 44,
    fontWeight: 600,
    lineHeight: 52,
  },
  buttonLabelSmall: {
    fontSize: 18,
    fontWeight: 600,
  },
  pressed: {
    opacity: 0.6,
  },
});
