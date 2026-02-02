import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  Bell,
  MapPin,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  User,
  Lock,
  MessageCircle,
  Eye,
  Users,
  Palette,
  Sun,
  Moon,
  Check,
} from 'lucide-react-native';
import { useAppStore } from '@/lib/store';

type SettingsSection = 'main' | 'notifications' | 'location' | 'privacy' | 'help' | 'appearance';

type ThemeOption = 'dark' | 'light' | 'sunset' | 'ocean' | 'forest';

const themeOptions: { id: ThemeOption; name: string; colors: { bg: string; accent: string; card: string } }[] = [
  { id: 'dark', name: 'Dark', colors: { bg: '#0C0A09', accent: '#FF7B4A', card: '#1C1917' } },
  { id: 'light', name: 'Light', colors: { bg: '#FAFAFA', accent: '#FF7B4A', card: '#FFFFFF' } },
  { id: 'sunset', name: 'Sunset', colors: { bg: '#1A1025', accent: '#FF6B9D', card: '#2D1B3D' } },
  { id: 'ocean', name: 'Ocean', colors: { bg: '#0A1628', accent: '#00D4FF', card: '#152238' } },
  { id: 'forest', name: 'Forest', colors: { bg: '#0D1A0F', accent: '#4ADE80', card: '#1A2F1C' } },
];

export default function SettingsScreen() {
  const router = useRouter();
  const setAuthenticated = useAppStore((s) => s.setAuthenticated);
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  const [section, setSection] = useState<SettingsSection>('main');

  // Settings state
  const [notifications, setNotifications] = useState({
    posts: true,
    comments: true,
    reactions: true,
    messages: true,
    stories: true,
    circleActivity: false,
  });

  const [location, setLocation] = useState({
    enabled: true,
    shareWith: 'all' as 'all' | 'select' | 'none',
    precision: 'exact' as 'exact' | 'approximate',
    autoHide: '24h' as '24h' | '1h' | 'never',
  });

  const [privacy, setPrivacy] = useState({
    joinMethod: 'invite' as 'invite' | 'username',
    canMessage: 'circles' as 'circles' | 'mutual' | 'nobody',
  });

  const [selectedTheme, setSelectedTheme] = useState<ThemeOption>('dark');

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (section === 'main') {
      router.back();
    } else {
      setSection('main');
    }
  };

  const handleLogout = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          setAuthenticated(false);
          setOnboarded(false);
          setCurrentUser(null);
          router.replace('/');
        },
      },
    ]);
  };

  const renderSwitch = (
    value: boolean,
    onValueChange: (val: boolean) => void
  ) => (
    <Switch
      value={value}
      onValueChange={(val) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onValueChange(val);
      }}
      trackColor={{ false: '#292524', true: '#FF7B4A80' }}
      thumbColor={value ? '#FF7B4A' : '#78716C'}
    />
  );

  const renderOptionRow = (
    label: string,
    options: { value: string; label: string }[],
    currentValue: string,
    onChange: (value: string) => void
  ) => (
    <View className="mb-4">
      <Text className="text-tribes-muted text-sm mb-2">{label}</Text>
      <View className="flex-row" style={{ gap: 8 }}>
        {options.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onChange(option.value);
            }}
            className={`flex-1 py-3 rounded-xl items-center ${
              currentValue === option.value
                ? 'bg-tribes-accent'
                : 'bg-tribes-card border border-tribes-border'
            }`}
          >
            <Text
              className={`font-medium ${
                currentValue === option.value ? 'text-white' : 'text-tribes-muted'
              }`}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  // Notifications Section
  if (section === 'notifications') {
    return (
      <View className="flex-1 bg-tribes-bg">
        <SafeAreaView edges={['top']} className="flex-1">
          <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
            <Pressable onPress={handleBack} className="mr-4">
              <ArrowLeft size={24} color="#fff" />
            </Pressable>
            <Text className="text-white font-semibold text-lg">Notifications</Text>
          </View>

          <ScrollView className="flex-1 px-4 py-6">
            {[
              { key: 'posts', label: 'New posts', icon: User },
              { key: 'comments', label: 'Comments', icon: MessageCircle },
              { key: 'reactions', label: 'Reactions', icon: Eye },
              { key: 'messages', label: 'Messages', icon: MessageCircle },
              { key: 'stories', label: 'Story views', icon: Eye },
              { key: 'circleActivity', label: 'Circle activity', icon: Users },
            ].map((item) => (
              <View
                key={item.key}
                className="flex-row items-center justify-between py-4 border-b border-tribes-border"
              >
                <View className="flex-row items-center">
                  <item.icon size={20} color="#78716C" />
                  <Text className="text-white ml-3">{item.label}</Text>
                </View>
                {renderSwitch(
                  notifications[item.key as keyof typeof notifications],
                  (val) =>
                    setNotifications({ ...notifications, [item.key]: val })
                )}
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Location Section
  if (section === 'location') {
    return (
      <View className="flex-1 bg-tribes-bg">
        <SafeAreaView edges={['top']} className="flex-1">
          <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
            <Pressable onPress={handleBack} className="mr-4">
              <ArrowLeft size={24} color="#fff" />
            </Pressable>
            <Text className="text-white font-semibold text-lg">Location</Text>
          </View>

          <ScrollView className="flex-1 px-4 py-6">
            <View className="flex-row items-center justify-between py-4 border-b border-tribes-border mb-6">
              <View>
                <Text className="text-white font-medium">Location Sharing</Text>
                <Text className="text-tribes-muted text-sm mt-1">
                  Let friends see where you are
                </Text>
              </View>
              {renderSwitch(location.enabled, (val) =>
                setLocation({ ...location, enabled: val })
              )}
            </View>

            {location.enabled && (
              <>
                {renderOptionRow(
                  'Share with',
                  [
                    { value: 'all', label: 'All Circles' },
                    { value: 'select', label: 'Select' },
                    { value: 'none', label: 'Nobody' },
                  ],
                  location.shareWith,
                  (val) =>
                    setLocation({
                      ...location,
                      shareWith: val as typeof location.shareWith,
                    })
                )}

                {renderOptionRow(
                  'Location precision',
                  [
                    { value: 'exact', label: 'Exact' },
                    { value: 'approximate', label: 'Approximate' },
                  ],
                  location.precision,
                  (val) =>
                    setLocation({
                      ...location,
                      precision: val as typeof location.precision,
                    })
                )}

                {renderOptionRow(
                  'Auto-hide after',
                  [
                    { value: '1h', label: '1 hour' },
                    { value: '24h', label: '24 hours' },
                    { value: 'never', label: 'Never' },
                  ],
                  location.autoHide,
                  (val) =>
                    setLocation({
                      ...location,
                      autoHide: val as typeof location.autoHide,
                    })
                )}
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Appearance Section
  if (section === 'appearance') {
    return (
      <View className="flex-1 bg-tribes-bg">
        <SafeAreaView edges={['top']} className="flex-1">
          <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
            <Pressable onPress={handleBack} className="mr-4">
              <ArrowLeft size={24} color="#fff" />
            </Pressable>
            <Text className="text-white font-semibold text-lg">Appearance</Text>
          </View>

          <ScrollView className="flex-1 px-4 py-6">
            <Text className="text-tribes-muted text-sm mb-4">Choose a theme</Text>

            <View style={{ gap: 12 }}>
              {themeOptions.map((theme) => {
                const isSelected = selectedTheme === theme.id;
                return (
                  <Pressable
                    key={theme.id}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setSelectedTheme(theme.id);
                    }}
                    className={`flex-row items-center p-4 rounded-2xl border ${
                      isSelected ? 'border-tribes-accent' : 'border-tribes-border'
                    }`}
                    style={{ backgroundColor: theme.colors.bg }}
                  >
                    {/* Theme preview */}
                    <View
                      className="w-14 h-14 rounded-xl mr-4 items-center justify-center"
                      style={{ backgroundColor: theme.colors.card }}
                    >
                      {theme.id === 'light' ? (
                        <Sun size={24} color={theme.colors.accent} />
                      ) : (
                        <Moon size={24} color={theme.colors.accent} />
                      )}
                    </View>

                    <View className="flex-1">
                      <Text style={{ color: theme.id === 'light' ? '#1C1917' : '#fff', fontWeight: '600' }}>
                        {theme.name}
                      </Text>
                      <View className="flex-row mt-2" style={{ gap: 6 }}>
                        <View
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: theme.colors.bg, borderWidth: 1, borderColor: theme.colors.accent }}
                        />
                        <View
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: theme.colors.card }}
                        />
                        <View
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: theme.colors.accent }}
                        />
                      </View>
                    </View>

                    {isSelected && (
                      <View className="w-8 h-8 rounded-full bg-tribes-accent items-center justify-center">
                        <Check size={18} color="#fff" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text className="text-tribes-muted text-sm mt-6 text-center">
              Theme changes will apply across the app
            </Text>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Privacy Section
  if (section === 'privacy') {
    return (
      <View className="flex-1 bg-tribes-bg">
        <SafeAreaView edges={['top']} className="flex-1">
          <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
            <Pressable onPress={handleBack} className="mr-4">
              <ArrowLeft size={24} color="#fff" />
            </Pressable>
            <Text className="text-white font-semibold text-lg">Privacy</Text>
          </View>

          <ScrollView className="flex-1 px-4 py-6">
            {renderOptionRow(
              'Circle join method',
              [
                { value: 'invite', label: 'Invite Only' },
                { value: 'username', label: 'Invite + Username' },
              ],
              privacy.joinMethod,
              (val) =>
                setPrivacy({
                  ...privacy,
                  joinMethod: val as typeof privacy.joinMethod,
                })
            )}

            {renderOptionRow(
              'Who can message me',
              [
                { value: 'circles', label: 'Anyone in circles' },
                { value: 'mutual', label: 'Mutual circles' },
                { value: 'nobody', label: 'Nobody' },
              ],
              privacy.canMessage,
              (val) =>
                setPrivacy({
                  ...privacy,
                  canMessage: val as typeof privacy.canMessage,
                })
            )}

            <Pressable className="flex-row items-center justify-between py-4 border-b border-tribes-border mt-4">
              <View className="flex-row items-center">
                <Lock size={20} color="#78716C" />
                <Text className="text-white ml-3">Blocked Users</Text>
              </View>
              <ChevronRight size={20} color="#78716C" />
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Help Section
  if (section === 'help') {
    const faqItems = [
      {
        q: 'What are Circles?',
        a: 'Circles are private groups of 15-30 friends where you can share posts, stories, and messages.',
      },
      {
        q: 'What are Crews?',
        a: 'Crews are smaller subgroups within a Circle for more specific conversations.',
      },
      {
        q: 'Who can see my posts?',
        a: 'Only members of the Circle you post to can see your posts. There are no public profiles.',
      },
      {
        q: 'How does location sharing work?',
        a: 'When enabled, friends in your circles can see your location on the map. You can control who sees it and for how long.',
      },
    ];

    return (
      <View className="flex-1 bg-tribes-bg">
        <SafeAreaView edges={['top']} className="flex-1">
          <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
            <Pressable onPress={handleBack} className="mr-4">
              <ArrowLeft size={24} color="#fff" />
            </Pressable>
            <Text className="text-white font-semibold text-lg">Help & Support</Text>
          </View>

          <ScrollView className="flex-1 px-4 py-6">
            <Text className="text-tribes-muted text-sm mb-4">
              Frequently Asked Questions
            </Text>

            {faqItems.map((item, index) => (
              <View
                key={index}
                className="bg-tribes-card border border-tribes-border rounded-xl p-4 mb-3"
              >
                <Text className="text-white font-medium mb-2">{item.q}</Text>
                <Text className="text-tribes-muted">{item.a}</Text>
              </View>
            ))}

            <View className="mt-6">
              <Pressable className="flex-row items-center justify-between py-4 border-b border-tribes-border">
                <Text className="text-white">Contact Support</Text>
                <ChevronRight size={20} color="#78716C" />
              </Pressable>
              <Pressable className="flex-row items-center justify-between py-4 border-b border-tribes-border">
                <Text className="text-white">Report a Bug</Text>
                <ChevronRight size={20} color="#78716C" />
              </Pressable>
              <Pressable className="flex-row items-center justify-between py-4 border-b border-tribes-border">
                <Text className="text-white">Terms of Service</Text>
                <ChevronRight size={20} color="#78716C" />
              </Pressable>
              <Pressable className="flex-row items-center justify-between py-4 border-b border-tribes-border">
                <Text className="text-white">Privacy Policy</Text>
                <ChevronRight size={20} color="#78716C" />
              </Pressable>
            </View>

            <Text className="text-tribes-muted text-center mt-8">
              Tribes v1.0.0
            </Text>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Main Settings
  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
          <Pressable onPress={handleBack} className="mr-4">
            <ArrowLeft size={24} color="#fff" />
          </Pressable>
          <Text className="text-white font-semibold text-lg">Settings</Text>
        </View>

        <ScrollView className="flex-1 px-4 py-6">
          {[
            {
              icon: Palette,
              label: 'Appearance',
              section: 'appearance' as const,
            },
            {
              icon: Bell,
              label: 'Notifications',
              section: 'notifications' as const,
            },
            { icon: MapPin, label: 'Location', section: 'location' as const },
            { icon: Shield, label: 'Privacy', section: 'privacy' as const },
            {
              icon: HelpCircle,
              label: 'Help & Support',
              section: 'help' as const,
            },
          ].map((item) => (
            <Pressable
              key={item.section}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSection(item.section);
              }}
              className="flex-row items-center justify-between py-4 border-b border-tribes-border"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-xl bg-tribes-card items-center justify-center">
                  <item.icon size={20} color="#FF7B4A" />
                </View>
                <Text className="text-white ml-4">{item.label}</Text>
              </View>
              <ChevronRight size={20} color="#78716C" />
            </Pressable>
          ))}

          <Pressable
            onPress={handleLogout}
            className="flex-row items-center py-4 mt-8"
          >
            <View className="w-10 h-10 rounded-xl bg-tribes-error/20 items-center justify-center">
              <LogOut size={20} color="#EF4444" />
            </View>
            <Text className="text-tribes-error ml-4 font-medium">Log Out</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
