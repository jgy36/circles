import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Users, ChevronRight, User, MessageCircle } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';
import { getTimeAgo } from '@/lib/mock-data';
import { StoryAvatar } from '@/components/StoryAvatar';

// Color coding for different chat types
const chatTypeColors = {
  circle: { bg: '#FF7B4A20', text: '#FF7B4A', label: 'Circle' }, // Orange
  crew: { bg: '#00D4FF20', text: '#00D4FF', label: 'Crew' }, // Cyan
  dm: { bg: '#4ADE8020', text: '#4ADE80', label: 'Direct' }, // Green
};

type ChatItem = {
  id: string;
  type: 'circle' | 'crew' | 'dm';
  name: string;
  iconUrl: string;
  lastMessage?: string;
  lastMessageAt: Date;
  unreadCount: number;
  memberCount?: number;
  circleId?: string;
  crewId?: string;
  userId?: string;
};

export default function CirclesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const circles = useAppStore((s) => s.circles);
  const crews = useAppStore((s) => s.crews);
  const chats = useAppStore((s) => s.chats);
  const stories = useAppStore((s) => s.stories);
  const currentUser = useAppStore((s) => s.currentUser);

  // Combine circles and crews into chat list
  const chatList = useMemo<ChatItem[]>(() => {
    const items: ChatItem[] = [];

    // Add circle chats
    circles.forEach((circle) => {
      const chat = chats.find(
        (c) => c.type === 'circle' && c.circleId === circle.id
      );
      items.push({
        id: `circle-${circle.id}`,
        type: 'circle',
        name: circle.name,
        iconUrl: circle.iconUrl,
        lastMessage: chat?.messages[chat.messages.length - 1]?.text,
        lastMessageAt: chat?.lastMessageAt || circle.lastActivityAt,
        unreadCount: chat?.unreadCount || 0,
        memberCount: circle.memberCount,
        circleId: circle.id,
      });
    });

    // Add crew chats
    crews.forEach((crew) => {
      const chat = chats.find(
        (c) => c.type === 'crew' && c.crewId === crew.id
      );
      items.push({
        id: `crew-${crew.id}`,
        type: 'crew',
        name: crew.name,
        iconUrl: crew.iconUrl,
        lastMessage: chat?.messages[chat.messages.length - 1]?.text,
        lastMessageAt: chat?.lastMessageAt || crew.lastActivityAt,
        unreadCount: chat?.unreadCount || 0,
        memberCount: crew.memberCount,
        circleId: crew.circleId,
        crewId: crew.id,
      });
    });

    // Add DM chats
    chats
      .filter((c) => c.type === 'dm')
      .forEach((chat) => {
        const otherUser = chat.participants.find(
          (p) => p.id !== currentUser?.id
        );
        if (otherUser) {
          items.push({
            id: `dm-${chat.id}`,
            type: 'dm',
            name: otherUser.displayName,
            iconUrl: otherUser.avatarUrl,
            lastMessage: chat.messages[chat.messages.length - 1]?.text,
            lastMessageAt: chat.lastMessageAt,
            unreadCount: chat.unreadCount,
            userId: otherUser.id,
          });
        }
      });

    // Sort by last message time
    return items.sort(
      (a, b) =>
        new Date(b.lastMessageAt).getTime() -
        new Date(a.lastMessageAt).getTime()
    );
  }, [circles, crews, chats, currentUser?.id]);

  // Get stories for circles/crews
  const circleStories = useMemo(() => {
    const storyMap = new Map<
      string,
      { circleId: string; name: string; hasUnviewed: boolean; user: any }
    >();

    stories
      .filter((s) => s.circleId)
      .forEach((story) => {
        const circle = circles.find((c) => c.id === story.circleId);
        if (circle) {
          const hasUnviewed = !story.viewedBy.includes(currentUser?.id || '');
          const existing = storyMap.get(circle.id);

          if (!existing || hasUnviewed) {
            storyMap.set(circle.id, {
              circleId: circle.id,
              name: circle.name,
              hasUnviewed: existing?.hasUnviewed || hasUnviewed,
              user: story.user,
            });
          }
        }
      });

    return Array.from(storyMap.values());
  }, [stories, circles, currentUser?.id]);

  const handleOpenChat = (item: ChatItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (item.type === 'dm') {
      router.push(`/chat?type=dm&userId=${item.userId}`);
    } else if (item.type === 'circle') {
      router.push(`/chat?type=circle&circleId=${item.circleId}`);
    } else {
      router.push(
        `/chat?type=crew&circleId=${item.circleId}&crewId=${item.crewId}`
      );
    }
  };

  const handleOpenCircleStory = (circleId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/story-viewer?circleId=${circleId}`);
  };

  const renderChatItem = ({ item }: { item: ChatItem }) => {
    const typeColor = chatTypeColors[item.type];

    return (
      <Pressable
        onPress={() => handleOpenChat(item)}
        className="flex-row items-center px-4 py-3 border-b"
        style={{ borderColor: colors.border }}
      >
        <View className="relative">
          {/* Colored ring based on chat type */}
          <View
            style={{
              borderRadius: 32,
              padding: 2,
              borderWidth: 2,
              borderColor: typeColor.text,
            }}
          >
            <Image
              source={{ uri: item.iconUrl }}
              style={{ width: 52, height: 52, borderRadius: 26 }}
              contentFit="cover"
            />
          </View>
          {/* Type indicator badge */}
          <View
            className="absolute -bottom-1 -right-1 rounded-full px-1.5 py-0.5"
            style={{ backgroundColor: typeColor.bg, borderWidth: 1, borderColor: typeColor.text }}
          >
            {item.type === 'circle' && <Users size={10} color={typeColor.text} />}
            {item.type === 'crew' && <MessageCircle size={10} color={typeColor.text} />}
            {item.type === 'dm' && <User size={10} color={typeColor.text} />}
          </View>
        </View>

        <View className="ml-4 flex-1">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <Text style={{ color: colors.text }} className="font-semibold text-lg" numberOfLines={1}>
                {item.name}
              </Text>
              {/* Type label */}
              <View
                className="ml-2 px-2 py-0.5 rounded-full"
                style={{ backgroundColor: typeColor.bg }}
              >
                <Text style={{ color: typeColor.text, fontSize: 10, fontWeight: '600' }}>
                  {typeColor.label}
                </Text>
              </View>
            </View>
            <Text style={{ color: colors.muted }} className="text-sm ml-2">
              {getTimeAgo(item.lastMessageAt)}
            </Text>
          </View>
          <View className="flex-row items-center justify-between mt-1">
            <Text
              className="flex-1 mr-2"
              numberOfLines={1}
              style={{ color: item.unreadCount > 0 ? colors.text : colors.muted }}
            >
              {item.lastMessage || 'No messages yet'}
            </Text>
            {item.unreadCount > 0 && (
              <View
                className="rounded-full px-2 py-0.5 min-w-6 items-center"
                style={{ backgroundColor: typeColor.text }}
              >
                <Text className="text-white text-xs font-bold">
                  {item.unreadCount}
                </Text>
              </View>
            )}
          </View>
          {item.memberCount && (
            <View className="flex-row items-center mt-1">
              <Users size={12} color={colors.muted} />
              <Text style={{ color: colors.muted }} className="text-xs ml-1">
                {item.memberCount} members
              </Text>
            </View>
          )}
        </View>

        <ChevronRight size={20} color={colors.muted} />
      </Pressable>
    );
  };

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="px-4 py-3 border-b" style={{ borderColor: colors.border }}>
          <Text className="text-2xl font-bold" style={{ color: colors.text }}>Messages</Text>
        </View>

        <FlashList
          data={chatList}
          renderItem={renderChatItem}
          estimatedItemSize={80}
          ListHeaderComponent={
            circleStories.length > 0 ? (
              <View className="border-b" style={{ borderColor: colors.border }}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                  }}
                  style={{ flexGrow: 0 }}
                >
                  {circleStories.map((story) => (
                    <StoryAvatar
                      key={story.circleId}
                      user={story.user}
                      hasUnviewedStory={story.hasUnviewed}
                      isCircleStory
                      circleName={story.name}
                      onPress={() => handleOpenCircleStory(story.circleId)}
                    />
                  ))}
                </ScrollView>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Text style={{ color: colors.muted }} className="text-lg">No circles yet</Text>
              <Text style={{ color: colors.muted }} className="text-sm mt-2">
                Create or join a circle to get started
              </Text>
            </View>
          }
          keyExtractor={(item) => item.id}
        />
      </SafeAreaView>
    </View>
  );
}
