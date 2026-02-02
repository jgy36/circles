import React, { useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Bell } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/lib/store';
import { CircleSelector } from '@/components/CircleSelector';
import { StoryAvatar } from '@/components/StoryAvatar';
import { PostCard } from '@/components/PostCard';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const currentUser = useAppStore((s) => s.currentUser);
  const posts = useAppStore((s) => s.posts);
  const stories = useAppStore((s) => s.stories);
  const circles = useAppStore((s) => s.circles);
  const selectedCircleId = useAppStore((s) => s.selectedCircleId);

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

  // Group stories by user
  const storyUsers = useMemo(() => {
    const userMap = new Map<
      string,
      { user: (typeof stories)[0]['user']; hasUnviewed: boolean }
    >();

    filteredStories.forEach((story) => {
      const existing = userMap.get(story.userId);
      const hasUnviewed = !story.viewedBy.includes(currentUser?.id || '');

      if (!existing) {
        userMap.set(story.userId, { user: story.user, hasUnviewed });
      } else if (hasUnviewed) {
        userMap.set(story.userId, { ...existing, hasUnviewed: true });
      }
    });

    return Array.from(userMap.entries()).map(([userId, data]) => ({
      userId,
      ...data,
    }));
  }, [filteredStories, currentUser?.id]);

  const handleOpenStory = useCallback(
    (userId: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.push(`/story-viewer?userId=${userId}`);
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
                    borderColor: '#292524',
                  }}
                  contentFit="cover"
                />
                <View className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-tribes-accent items-center justify-center border-2 border-tribes-bg">
                  <Text className="text-white text-sm font-bold">+</Text>
                </View>
              </View>
              <Text className="text-white text-xs mt-1">Your Story</Text>
            </Pressable>
          )}

          {/* Other stories */}
          {storyUsers.map(({ userId, user, hasUnviewed }) => (
            <StoryAvatar
              key={userId}
              user={user}
              hasUnviewedStory={hasUnviewed}
              onPress={() => handleOpenStory(userId)}
            />
          ))}
        </ScrollView>

        {/* Divider */}
        <View className="h-px bg-tribes-border" />
      </View>
    ),
    [currentUser, storyUsers, handleOpenStory, router]
  );

  const renderPost = useCallback(
    ({ item }: { item: (typeof posts)[0] }) => (
      <PostCard post={item} onOpenComments={handleOpenComments} />
    ),
    [handleOpenComments]
  );

  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-tribes-border">
          <CircleSelector />
          <View className="flex-row items-center">
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/notifications');
              }}
              className="w-10 h-10 rounded-full bg-tribes-card items-center justify-center"
            >
              <Bell size={20} color="#fff" />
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
              <Text className="text-tribes-muted text-lg">No posts yet</Text>
              <Text className="text-tribes-muted text-sm mt-2">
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
