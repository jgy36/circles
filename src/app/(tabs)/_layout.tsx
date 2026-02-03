import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, Map, Plus, MessageSquare, User } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/theme-context';

type TabIconProps = {
  focused: boolean;
  Icon: typeof Home;
  isCenter?: boolean;
  colors: {
    accent: string;
    muted: string;
  };
};

function TabIcon({ focused, Icon, isCenter, colors }: TabIconProps) {
  if (isCenter) {
    return (
      <View
        className="w-14 h-14 rounded-full items-center justify-center"
        style={{
          marginTop: -20,
          backgroundColor: colors.accent,
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Plus size={28} color="#fff" strokeWidth={2.5} />
      </View>
    );
  }

  return (
    <View className="items-center justify-center">
      <Icon
        size={24}
        color={focused ? colors.accent : colors.muted}
        strokeWidth={focused ? 2.5 : 2}
      />
      {focused && (
        <View className="w-1 h-1 rounded-full mt-1" style={{ backgroundColor: colors.accent }} />
      )}
    </View>
  );
}

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
          height: 85,
          paddingTop: 8,
          paddingBottom: 28,
        },
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} Icon={Home} colors={colors} />,
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} Icon={Map} colors={colors} />,
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} Icon={Plus} isCenter colors={colors} />
          ),
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
        }}
      />
      <Tabs.Screen
        name="circles"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} Icon={MessageSquare} colors={colors} />
          ),
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} Icon={User} colors={colors} />,
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        }}
      />
    </Tabs>
  );
}
