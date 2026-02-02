import React from 'react';
import { View, Pressable } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, Map, Plus, MessageCircle, User } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

type TabIconProps = {
  focused: boolean;
  Icon: typeof Home;
  isCenter?: boolean;
};

function TabIcon({ focused, Icon, isCenter }: TabIconProps) {
  if (isCenter) {
    return (
      <View
        className="w-14 h-14 rounded-full bg-tribes-accent items-center justify-center"
        style={{
          marginTop: -20,
          shadowColor: '#FF7B4A',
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
        color={focused ? '#FF7B4A' : '#78716C'}
        strokeWidth={focused ? 2.5 : 2}
      />
      {focused && (
        <View className="w-1 h-1 rounded-full bg-tribes-accent mt-1" />
      )}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0C0A09',
          borderTopColor: '#292524',
          borderTopWidth: 0.5,
          height: 85,
          paddingTop: 8,
          paddingBottom: 28,
        },
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#FF7B4A',
        tabBarInactiveTintColor: '#78716C',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} Icon={Home} />,
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} Icon={Map} />,
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} Icon={Plus} isCenter />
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
            <TabIcon focused={focused} Icon={MessageCircle} />
          ),
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} Icon={User} />,
        }}
        listeners={{
          tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        }}
      />
    </Tabs>
  );
}
