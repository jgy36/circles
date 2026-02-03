import React, { useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Bell, Users, Sparkles, ChevronRight, Plus } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';
import { CircleSelector } from '@/components/CircleSelector';
import { StoryAvatar } from '@/components/StoryAvatar';
import { PostCard } from '@/components/PostCard';

type StoryItem = {
  type: 'user' | 'circle' | 'crew';
  id: string;
  user?: (typeof import('@/lib/store').useAppStore.getState extends () => infer R ? R extends { stories: (infer S)[] } ? S : never : never)['user'];
  circleName?: string;
  crewName?: string;
  circleIcon?: string;
  crewIcon?: string;
  hasUnviewed: boolean;
  latestCreatedAt: Date;
  posterUser?: (typeof import('@/lib/store').useAppStore.getState extends () => infer R ? R extends { stories: (infer S)[] } ? S : never : never)['user'];
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const currentUser = useAppStore((s) => s.currentUser);
  const posts = useAppStore((s) => s.posts);
  const stories = useAppStore((s) => s.stories);
  const circles = useAppStore((s) => s.circles);
  const crews = useAppStore((s) => s.crews);
  const selectedCircleId = useAppStore((s) => s.selectedCircleId);
  const getActiveEventForCircle = useAppStore((s) => s.getActiveEventForCircle);

  // Get active event for selected circle
  const activeEvent = useMemo(() => {
    if (!selectedCircleId) return null;
    return getActiveEventForCircle(selectedCircleId);
  }, [selectedCircleId, getActiveEventForCircle]);

  // Get selected circle info
  const selectedCircle = useMemo(() => {
    if (!selectedCircleId) return null;
    return circles.find((c) => c.id === selectedCircleId);
  }, [selectedCircleId, circles]);

  // Filter posts based on selected circle
  const filteredPosts = useMemo(() => {
    if (!selectedCircleId) return posts;
    return posts.filter((post) => post.circleId === selectedCircleId);
  }, [posts, selectedCircleId]);

  // Filter stories based on selected circle
  const filteredStories = useMemo(() => {
    if (!selectedCircleId) return stories;
    return stories.filter(
      (story) => story.circleId === selectedCircleId || !story.circleId
    );
  }, [stories, selectedCircleId]);

  // Group stories by user, circle, or crew - sorted by latest created time
  const storyItems = useMemo(() => {
    const items: StoryItem[] = [];
    const userMap = new Map<string, StoryItem>();
    const circleMap = new Map<string, StoryItem>();
    const crewMap = new Map<string, StoryItem>();

    filteredStories.forEach((story) => {
      const hasUnviewed = !story.viewedBy.includes(currentUser?.id || '');
      const createdAt = new Date(story.createdAt);

      // Circle stories
      if (story.circleId && !story.crewId) {
        const circle = circles.find(c => c.id === story.circleId);
        if (circle) {
          const existing = circleMap.get(story.circleId);
          if (!existing) {
            circleMap.set(story.circleId, {
              type: 'circle',
              id: story.circleId,
              circleName: circle.name,
              circleIcon: circle.iconUrl,
              hasUnviewed,
              latestCreatedAt: createdAt,
              posterUser: story.user,
            });
          } else {
            if (createdAt > existing.latestCreatedAt) {
              circleMap.set(story.circleId, {
                ...existing,
                latestCreatedAt: createdAt,
                posterUser: story.user,
              });
            }
            if (hasUnviewed && !existing.hasUnviewed) {
              circleMap.set(story.circleId, { ...existing, hasUnviewed: true });
            }
          }
        }
      }
      // Crew stories
      else if (story.crewId) {
        const crew = crews.find(c => c.id === story.crewId);
        if (crew) {
          const existing = crewMap.get(story.crewId);
          if (!existing) {
            crewMap.set(story.crewId, {
              type: 'crew',
              id: story.crewId,
              crewName: crew.name,
              crewIcon: crew.iconUrl,
              hasUnviewed,
              latestCreatedAt: createdAt,
              posterUser: story.user,
            });
          } else {
            if (createdAt > existing.latestCreatedAt) {
              crewMap.set(story.crewId, {
                ...existing,
                latestCreatedAt: createdAt,
                posterUser: story.user,
              });
            }
            if (hasUnviewed && !existing.hasUnviewed) {
              crewMap.set(story.crewId, { ...existing, hasUnviewed: true });
            }
          }
        }
      }
      // Personal stories
      else {
        const existing = userMap.get(story.userId);
        if (!existing) {
          userMap.set(story.userId, {
            type: 'user',
            id: story.userId,
            user: story.user,
            hasUnviewed,
            latestCreatedAt: createdAt,
          });
        } else {
          if (createdAt > existing.latestCreatedAt) {
            userMap.set(story.userId, { ...existing, latestCreatedAt: createdAt });
          }
          if (hasUnviewed && !existing.hasUnviewed) {
            userMap.set(story.userId, { ...existing, hasUnviewed: true });
          }
        }
      }
    });

    // Combine all items
    items.push(...userMap.values());
    items.push(...circleMap.values());
    items.push(...crewMap.values());

    // Sort by latest created time (newest first)
    return items.sort((a, b) => b.latestCreatedAt.getTime() - a.latestCreatedAt.getTime());
  }, [filteredStories, currentUser?.id, circles, crews]);

  const handleOpenStory = useCallback(
    (item: StoryItem) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (item.type === 'user') {
        router.push(`/story-viewer?userId=${item.id}`);
      } else if (item.type === 'circle') {
        router.push(`/story-viewer?circleId=${item.id}`);
      } else if (item.type === 'crew') {
        router.push(`/story-viewer?crewId=${item.id}`);
      }
    },
    [router]
  );

  const handleOpenComments = useCallback(
    (postId: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.push(`/comments?postId=${postId}`);
    },
    [router]
  );

  const renderHeader = useCallback(
    () => (
      <View>
        {/* Active Event Banner */}
        {activeEvent && (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push(`/event-mode?eventId=${activeEvent.id}`);
            }}
            className="mx-4 mt-3 rounded-2xl p-4 flex-row items-center"
            style={{ backgroundColor: `${colors.accent}20` }}
          >
            <View
              className="w-12 h-12 rounded-full items-center justify-center mr-4"
              style={{ backgroundColor: colors.accent }}
            >
              <Sparkles size={24} color="#fff" />
            </View>
            <View className="flex-1">
              <View className="flex-row items-center">
                <View
                  className="w-2 h-2 rounded-full mr-2"
                  style={{ backgroundColor: '#4ADE80' }}
                />
                <Text className="font-bold" style={{ color: colors.accent }}>
                  Event Active
                </Text>
              </View>
              <Text className="font-semibold mt-0.5" style={{ color: colors.text }}>
                {activeEvent.title}
              </Text>
              <Text className="text-sm" style={{ color: colors.muted }}>
                {activeEvent.participants.length} people • {activeEvent.posts.length} posts
              </Text>
            </View>
            <ChevronRight size={24} color={colors.accent} />
          </Pressable>
        )}

        {/* Start Event Button (when no active event) */}
        {!activeEvent && selectedCircle && (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push(`/start-event?circleId=${selectedCircleId}`);
            }}
            className="mx-4 mt-3 rounded-2xl p-3 flex-row items-center justify-center"
            style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
          >
            <Plus size={18} color={colors.accent} />
            <Text className="font-medium ml-2" style={{ color: colors.accent }}>
              Start Event
            </Text>
          </Pressable>
        )}

        {/* Stories Bar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
          style={{ flexGrow: 0 }}
        >
          {/* Your story */}
          {currentUser && (
            <Pressable
              onPress={() => router.push('/(tabs)/create')}
              className="items-center mr-4"
            >
              <View className="relative">
                <Image
                  source={{ uri: currentUser.avatarUrl }}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    borderWidth: 2,
                    borderColor: colors.border,
                  }}
                  contentFit="cover"
                />
                <View className="absolute bottom-0 right-0 w-6 h-6 rounded-full items-center justify-center border-2" style={{ backgroundColor: colors.accent, borderColor: colors.bg }}>
                  <Text className="text-white text-sm font-bold">+</Text>
                </View>
              </View>
              <Text style={{ color: colors.text }} className="text-xs mt-1">Your Story</Text>
            </Pressable>
          )}

          {/* Other stories - personal, circle, and crew */}
          {storyItems.map((item) => {
            if (item.type === 'user' && item.user) {
              return (
                <StoryAvatar
                  key={`user-${item.id}`}
                  user={item.user}
                  hasUnviewedStory={item.hasUnviewed}
                  onPress={() => handleOpenStory(item)}
                />
              );
            }
            // Circle story
            if (item.type === 'circle') {
              return (
                <Pressable
                  key={`circle-${item.id}`}
                  onPress={() => handleOpenStory(item)}
                  className="items-center mr-4"
                >
                  <View className="relative">
                    <View
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 34,
                        padding: 2,
                        borderWidth: 2,
                        borderColor: item.hasUnviewed ? colors.accent : colors.border,
                      }}
                    >
                      <Image
                        source={{ uri: item.circleIcon }}
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 30,
                        }}
                        contentFit="cover"
                      />
                    </View>
                    {/* Group indicator */}
                    <View className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full items-center justify-center border-2" style={{ backgroundColor: colors.accent, borderColor: colors.bg }}>
                      <Users size={12} color="#fff" />
                    </View>
                    {/* Poster avatar overlay */}
                    {item.posterUser && (
                      <View className="absolute -top-1 -left-1">
                        <Image
                          source={{ uri: item.posterUser.avatarUrl }}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            borderWidth: 2,
                            borderColor: colors.bg,
                          }}
                          contentFit="cover"
                        />
                      </View>
                    )}
                  </View>
                  <Text style={{ color: colors.text }} className="text-xs mt-1 max-w-16" numberOfLines={1}>
                    {item.circleName}
                  </Text>
                </Pressable>
              );
            }
            // Crew story
            if (item.type === 'crew') {
              return (
                <Pressable
                  key={`crew-${item.id}`}
                  onPress={() => handleOpenStory(item)}
                  className="items-center mr-4"
                >
                  <View className="relative">
                    <View
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 34,
                        padding: 2,
                        borderWidth: 2,
                        borderColor: item.hasUnviewed ? '#00D4FF' : colors.border,
                      }}
                    >
                      <Image
                        source={{ uri: item.crewIcon }}
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 30,
                        }}
                        contentFit="cover"
                      />
                    </View>
                    {/* Crew indicator */}
                    <View className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-cyan-400 items-center justify-center border-2" style={{ borderColor: colors.bg }}>
                      <Users size={12} color="#fff" />
                    </View>
                    {/* Poster avatar overlay */}
                    {item.posterUser && (
                      <View className="absolute -top-1 -left-1">
                        <Image
                          source={{ uri: item.posterUser.avatarUrl }}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            borderWidth: 2,
                            borderColor: colors.bg,
                          }}
                          contentFit="cover"
                        />
                      </View>
                    )}
                  </View>
                  <Text style={{ color: colors.text }} className="text-xs mt-1 max-w-16" numberOfLines={1}>
                    {item.crewName}
                  </Text>
                </Pressable>
              );
            }
            return null;
          })}
        </ScrollView>

        {/* Divider */}
        <View className="h-px" style={{ backgroundColor: colors.border }} />
      </View>
    ),
    [currentUser, storyItems, handleOpenStory, router, colors, activeEvent, selectedCircle, selectedCircleId]
  );

  const renderPost = useCallback(
    ({ item }: { item: (typeof posts)[0] }) => (
      <PostCard post={item} onOpenComments={handleOpenComments} />
    ),
    [handleOpenComments]
  );

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b" style={{ borderColor: colors.border }}>
          <CircleSelector />
          <View className="flex-row items-center">
            {activeEvent && (
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  router.push(`/event-mode?eventId=${activeEvent.id}`);
                }}
                className="rounded-full px-4 py-2 mr-2"
                style={{ backgroundColor: `${colors.accent}20` }}
              >
                <Text className="font-semibold" style={{ color: colors.accent }}>
                  Event View
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/notifications');
              }}
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: colors.card }}
            >
              <Bell size={20} color={colors.text} />
            </Pressable>
          </View>
        </View>

        {/* Feed */}
        <FlashList
          data={filteredPosts}
          renderItem={renderPost}
          estimatedItemSize={500}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Text style={{ color: colors.muted }} className="text-lg">No posts yet</Text>
              <Text style={{ color: colors.muted }} className="text-sm mt-2">
                Posts from your circles will appear here
              </Text>
            </View>
          }
          keyExtractor={(item) => item.id}
        />
      </SafeAreaView>
    </View>
  );
}
