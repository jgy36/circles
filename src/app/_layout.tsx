import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import {
  mockCircles,
  mockCrews,
  mockPosts,
  mockStories,
  mockChats,
  mockCurrentUser,
} from '@/lib/mock-data';

export const unstable_settings = {
  initialRouteName: 'index',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

// Custom dark theme for Tribes
const TribesTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#FF7B4A',
    background: '#0C0A09',
    card: '#1C1917',
    text: '#FAFAF9',
    border: '#292524',
    notification: '#FF7B4A',
  },
};

function RootLayoutNav() {
  return (
    <ThemeProvider value={TribesTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0C0A09' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="phone-auth" />
        <Stack.Screen name="verify-code" />
        <Stack.Screen name="profile-setup" />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen
          name="story-viewer"
          options={{
            presentation: 'fullScreenModal',
            animation: 'fade',
          }}
        />
        <Stack.Screen
          name="comments"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="chat"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="user-profile"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="circle-members"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const loadPersistedState = useAppStore((s) => s.loadPersistedState);
  const setCircles = useAppStore((s) => s.setCircles);
  const setCrews = useAppStore((s) => s.setCrews);
  const setPosts = useAppStore((s) => s.setPosts);
  const setStories = useAppStore((s) => s.setStories);
  const setChats = useAppStore((s) => s.setChats);

  useEffect(() => {
    async function prepare() {
      try {
        // Load persisted auth state
        await loadPersistedState();

        // Load mock data
        setCircles(mockCircles);
        setCrews(mockCrews);
        setPosts(mockPosts);
        setStories(mockStories);
        setChats(mockChats);
      } catch (e) {
        console.error('Failed to load app state:', e);
      } finally {
        setIsReady(true);
        await SplashScreen.hideAsync();
      }
    }

    prepare();
  }, []);

  if (!isReady) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardProvider>
          <StatusBar style="light" />
          <RootLayoutNav />
        </KeyboardProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
