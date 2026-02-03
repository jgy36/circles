import { ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { ThemeProvider, useTheme, useNavigationTheme } from '@/lib/theme-context';
import {
  mockCircles,
  mockCrews,
  mockPosts,
  mockStories,
  mockChats,
} from '@/lib/mock-data';

export const unstable_settings = {
  initialRouteName: 'index',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const navigationTheme = useNavigationTheme();
  const { colors, themeId } = useTheme();

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style={themeId === 'light' ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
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
        <Stack.Screen
          name="preferences"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="start-event"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="event-mode"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="event-roles"
          options={{
            presentation: 'fullScreenModal',
            animation: 'fade',
          }}
        />
        <Stack.Screen
          name="event-recap"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="event-album"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="past-events"
          options={{
            animation: 'slide_from_right',
          }}
        />
      </Stack>
    </NavigationThemeProvider>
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
          <ThemeProvider>
            <RootLayoutNav />
          </ThemeProvider>
        </KeyboardProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
