import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { MenuButton } from '@/components/menu-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const router = useRouter();

  // One named handler per destination: each is a drop-in point for a selection
  // haptic once that layer lands.
  function goToCounter() {
    router.push('/counter');
  }

  function goToTodos() {
    router.push('/todos');
  }

  function goToPong() {
    router.push('/pong');
  }

  return (
    <Screen title="Haptics Demo">
      <ThemedView style={styles.menu}>
        <ThemedText type="small" themeColor="textSecondary">
          Flip the switch above, then try each demo with haptics on and off.
        </ThemedText>

        <MenuButton label="Counter" subtitle="Button presses" onPress={goToCounter} />
        <MenuButton label="Todo List" subtitle="Adding and completing items" onPress={goToTodos} />
        <MenuButton label="Pong" subtitle="Collisions in a live animation" onPress={goToPong} />
      </ThemedView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  menu: {
    flex: 1,
    gap: Spacing.three,
  },
});
