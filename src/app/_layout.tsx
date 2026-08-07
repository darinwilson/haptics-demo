import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { HapticsProvider } from '@/state/haptics';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    // Required by the pan gesture in the Pong screen.
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <HapticsProvider>
          <AnimatedSplashOverlay />
          <Stack>
            {/* `title` is unused by the hidden header, but names the back button
                on every screen pushed from here. */}
            <Stack.Screen name="index" options={{ headerShown: false, title: 'Home' }} />
            <Stack.Screen name="counter" options={{ title: 'Counter' }} />
            <Stack.Screen name="todos" options={{ title: 'Todo List' }} />
            <Stack.Screen name="pong" options={{ title: 'Pong' }} />
          </Stack>
        </HapticsProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
