import React, { useState, useMemo } from 'react';
import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Image as ImageIcon, Map, Calendar, MoreVertical } from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore } from '@/lib/store';
import { EventTimeline } from '@/components/event/EventTimeline';
import { EventMap } from '@/components/event/EventMap';
import { EventItinerary } from '@/components/event/EventItinerary';

const { width } = Dimensions.get('window');

type TabId = 'timeline' | 'map' | 'itinerary';

const tabs: { id: TabId; label: string; icon: typeof ImageIcon }[] = [
  { id: 'timeline', label: 'Timeline', icon: ImageIcon },
  { id: 'map', label: 'Map', icon: Map },
  { id: 'itinerary', label: 'Plan', icon: Calendar },
];

export default function EventModeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();

  const events = useAppStore((s) => s.events);
  const currentUser = useAppStore((s) => s.currentUser);
  const endEvent = useAppStore((s) => s.endEvent);

  const event = useMemo(() => events.find((e) => e.id === eventId), [events, eventId]);

  const [activeTab, setActiveTab] = useState<TabId>('timeline');
  const [showMenu, setShowMenu] = useState(false);

  const isCreator = event?.creatorId === currentUser?.id;

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleEndEvent = () => {
    if (!event) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    endEvent(event.id);
    setShowMenu(false);
    router.replace(`/event-roles?eventId=${event.id}`);
  };

  const handleTabChange = (tabId: TabId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tabId);
  };

  if (!event) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>Event not found</Text>
        <Pressable onPress={handleBack} className="mt-4">
          <Text style={{ color: colors.accent }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View
          className="px-4 py-3 border-b"
          style={{ borderColor: colors.border }}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <Pressable onPress={handleBack} className="mr-3">
                <ArrowLeft size={24} color={colors.text} />
              </Pressable>
              <View className="flex-1">
                <Text className="font-bold text-lg" style={{ color: colors.text }} numberOfLines={1}>
                  {event.title}
                </Text>
                <Text className="text-sm" style={{ color: colors.muted }}>
                  {event.circle.name} • {event.participants.length} people
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowMenu(!showMenu);
              }}
              className="p-2"
            >
              <MoreVertical size={24} color={colors.text} />
            </Pressable>
          </View>

          {/* Menu Dropdown */}
          {showMenu && (
            <View
              className="absolute top-16 right-4 rounded-xl overflow-hidden z-50"
              style={{
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.border,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 8,
              }}
            >
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowMenu(false);
                  router.push(`/event-album?eventId=${event.id}`);
                }}
                className="px-4 py-3 border-b"
                style={{ borderColor: colors.border }}
              >
                <Text style={{ color: colors.text }}>View Album</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowMenu(false);
                  router.push(`/past-events?circleId=${event.circleId}`);
                }}
                className="px-4 py-3 border-b"
                style={{ borderColor: colors.border }}
              >
                <Text style={{ color: colors.text }}>Past Events</Text>
              </Pressable>
              {isCreator && event.status === 'active' && (
                <Pressable onPress={handleEndEvent} className="px-4 py-3">
                  <Text style={{ color: '#EF4444' }}>End Event</Text>
                </Pressable>
              )}
            </View>
          )}

          {/* Tabs */}
          <View className="flex-row mt-3" style={{ gap: 8 }}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => handleTabChange(tab.id)}
                  className="flex-1 flex-row items-center justify-center py-2 rounded-xl"
                  style={{
                    backgroundColor: isActive ? colors.accent : colors.card,
                  }}
                >
                  <Icon size={18} color={isActive ? '#fff' : colors.muted} />
                  <Text
                    className="font-medium ml-2"
                    style={{ color: isActive ? '#fff' : colors.muted }}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Tab Content */}
        <View className="flex-1">
          {activeTab === 'timeline' && <EventTimeline event={event} />}
          {activeTab === 'map' && <EventMap event={event} />}
          {activeTab === 'itinerary' && <EventItinerary event={event} />}
        </View>
      </SafeAreaView>

      {/* Backdrop for menu */}
      {showMenu && (
        <Pressable
          className="absolute inset-0"
          style={{ backgroundColor: 'transparent' }}
          onPress={() => setShowMenu(false)}
        />
      )}
    </View>
  );
}
