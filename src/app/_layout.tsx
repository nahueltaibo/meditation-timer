import {
  Outfit_200ExtraLight, Outfit_300Light, Outfit_400Regular, Outfit_500Medium, useFonts,
} from '@expo-google-fonts/outfit';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { DarkTheme, Stack, ThemeProvider, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { configureNotifications } from '@/audio/notifications';
import { configureAudio } from '@/audio/player';
import { useAppStore } from '@/store/useAppStore';
import { useRunStore } from '@/store/useRunStore';
import { color, motion } from '@/theme/theme';
import { updater } from '@/updates';

SplashScreen.preventAutoHideAsync().catch(() => {});

const navTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: color.bg.base, card: color.bg.base, text: color.text.primary, border: color.bg.base },
};

function useHydrated() {
  const [ready, setReady] = useState(() => useAppStore.persist.hasHydrated() && useRunStore.persist.hasHydrated());
  useEffect(() => {
    const check = () => setReady(useAppStore.persist.hasHydrated() && useRunStore.persist.hasHydrated());
    const subs = [useAppStore.persist.onFinishHydration(check), useRunStore.persist.onFinishHydration(check)];
    check();
    return () => subs.forEach(u => u());
  }, []);
  return ready;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Outfit_200ExtraLight, Outfit_300Light, Outfit_400Regular, Outfit_500Medium });
  const hydrated = useHydrated();
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    configureAudio().catch(() => {});
    configureNotifications().catch(() => {});
    // GitHub APK build only: checks for a newer release 15 s after launch and every 6 h.
    return updater.start();
  }, []);

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    // Resume a sit the OS interrupted; a finished one was already logged.
    const run = useRunStore.getState().run;
    if (run && !run.done) router.push('/session');
    else if (run?.done) useRunStore.getState().clear();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.bg.base }}>
      <ThemeProvider value={navTheme}>
        <BottomSheetModalProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'fade',
              animationDuration: motion.screen.duration,
              contentStyle: { backgroundColor: color.bg.base },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="session" options={{ gestureEnabled: false }} />
            <Stack.Screen name="complete" options={{ gestureEnabled: false }} />
          </Stack>
        </BottomSheetModalProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
