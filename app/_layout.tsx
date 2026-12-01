import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { AppProvider, useApp } from '@/src/context/AppContext';
import { Colors } from '@/src/constants/theme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isReady, hasCompletedOnboarding, user } = useApp();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!isReady) return;

    const segs = segments as string[];
    const inAuthGroup = segs[0] === '(auth)';
    const isLegalRoute = segs[0] === 'settings' && segs[1] === 'legal';

    if (isLegalRoute) {
      return;
    }

    if (!hasCompletedOnboarding) {
      if (segs[1] !== 'welcome') {
        router.replace('/(auth)/welcome');
      }
      return;
    }

    if (!user) {
      if (segs[1] !== 'login' && segs[1] !== 'forgot-password') {
        router.replace('/(auth)/login');
      }
      return;
    }

    if (!user.username) {
      if (segs[1] !== 'username') {
        router.replace('/(auth)/username');
      }
      return;
    }

    if (inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [hasCompletedOnboarding, isReady, router, segments, user]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="stories/[id]" />
        <Stack.Screen name="stories/discover" />
        <Stack.Screen name="stories/saved" />
        <Stack.Screen name="stories/user/[username]" />
        <Stack.Screen name="memories/[id]" />
        <Stack.Screen name="memories/calendar" />
        <Stack.Screen name="memories/mood-tracker" />
        <Stack.Screen name="memories/letters" />
        <Stack.Screen name="settings/notifications" />
        <Stack.Screen name="settings/privacy" />
        <Stack.Screen name="settings/legal" />
        <Stack.Screen name="messages/index" />
        <Stack.Screen name="messages/[threadId]" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AppProvider>
      <RootNavigator />
    </AppProvider>
  );
}
