import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HapticsToggle } from '@/components/haptics-toggle';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';

export type ScreenProps = {
  /** Large in-content title. Omit on screens that use the native stack header. */
  title?: string;
  children: ReactNode;
};

/**
 * Shared shell for every screen: safe area, optional title, the global haptics
 * toggle, then content.
 */
export function Screen({ title, children }: ScreenProps) {
  // Screens with an in-content title hide the native header, so they own their
  // top inset. Screens without one get that inset from the header already.
  const edges = title
    ? (['top', 'left', 'right', 'bottom'] as const)
    : (['left', 'right', 'bottom'] as const);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={edges} style={styles.safeArea}>
        {title ? (
          <ThemedText type="title" style={styles.title}>
            {title}
          </ThemedText>
        ) : null}

        <HapticsToggle />

        <ThemedView style={styles.content}>{children}</ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.three,
    maxWidth: MaxContentWidth,
  },
  title: {
    alignSelf: 'stretch',
  },
  content: {
    flex: 1,
    alignSelf: 'stretch',
  },
});
