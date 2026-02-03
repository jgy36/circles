import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, MapPin, MessageCircle, Grid3X3, Users } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';
import { getTimeAgo, mockUsers } from '@/lib/mock-data';

const { width } = Dimensions.get('window');
const GRID_GAP = 2;
const GRID_COLUMNS = 3;
const IMAGE_SIZE = (width - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

export default function UserProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { userId } = useLocalSearchParams<{ userId: string }>();

  const posts = useAppStore((s) => s.posts);
  const circles = useAppStore((s) => s.circles);
  const currentUser = useAppStore((s) => s.currentUser);

  const user = useMemo(() => mockUsers.find((u) => u.id === userId), [userId]);

  const userPosts = useMemo(() => {
    if (!user) return [];
    const sharedCircleIds = circles
      .filter((c) => c.members.some((m) => m.id === userId) && c.members.some((m) => m.id === currentUser?.id))
      .map((c) => c.id);
    return posts.filter((p) => p.userId === userId && sharedCircleIds.includes(p.circleId));
  }, [posts, circles, userId, currentUser?.id]);

  const sharedCircles = useMemo(() => {
    if (!user) return [];
    return circles.filter((c) => c.members.some((m) => m.id === userId) && c.members.some((m) => m.id === currentUser?.id));
  }, [circles, userId, currentUser?.id]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleMessage = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/chat?type=dm&userId=${userId}`);
  };

  const handleSeeOnMap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/(tabs)/map?focusUserId=${userId}`);
  };

  const handleOpenCircle = (circleId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/circle-members?circleId=${circleId}`);
  };

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>User not found</Text>
        <Pressable onPress={handleBack} className="mt-4">
          <Text style={{ color: colors.accent }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="flex-row items-center px-4 py-3 border-b" style={{ borderColor: colors.border }}>
          <Pressable onPress={handleBack} className="mr-4">
            <ArrowLeft size={24} color={colors.text} />
          </Pressable>
          <Text className="font-semibold text-lg" style={{ color: colors.text }}>@{user.username}</Text>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-4 py-6 items-center">
            <Image source={{ uri: user.avatarUrl }} style={{ width: 100, height: 100, borderRadius: 50 }} contentFit="cover" />
            <Text className="text-xl font-bold mt-4" style={{ color: colors.text }}>{user.displayName}</Text>

            {user.vibeStatus && (
              <View className="flex-row items-center px-4 py-2 rounded-full mt-3" style={{ backgroundColor: `${colors.accent}20` }}>
                <Text className="text-xl mr-2">{user.vibeStatus.emoji}</Text>
                <Text className="font-medium" style={{ color: colors.accent }}>{user.vibeStatus.text}</Text>
              </View>
            )}
            {user.vibeStatus && (
              <Text className="text-sm mt-2" style={{ color: colors.muted }}>Last updated {getTimeAgo(user.vibeStatus.updatedAt)}</Text>
            )}
          </View>

          <View className="flex-row justify-center px-4 mb-6" style={{ gap: 16 }}>
            {user.locationSharingEnabled && user.lastLocation && (
              <Pressable
                onPress={handleSeeOnMap}
                className="items-center rounded-2xl px-6 py-4"
                style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
              >
                <MapPin size={24} color={colors.accent} />
                <Text className="text-sm mt-2" style={{ color: colors.text }}>See on Map</Text>
              </Pressable>
            )}

            <Pressable onPress={handleMessage} className="items-center rounded-2xl px-6 py-4" style={{ backgroundColor: colors.accent }}>
              <MessageCircle size={24} color="#fff" />
              <Text className="text-white text-sm mt-2">Message</Text>
            </Pressable>
          </View>

          <View className="px-4 mb-6">
            <Text className="font-semibold text-lg mb-3" style={{ color: colors.text }}>In This Circle</Text>
            {sharedCircles.map((circle) => (
              <Pressable
                key={circle.id}
                onPress={() => handleOpenCircle(circle.id)}
                className="flex-row items-center rounded-2xl p-4 mb-3"
                style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
              >
                <Image source={{ uri: circle.iconUrl }} style={{ width: 48, height: 48, borderRadius: 24 }} contentFit="cover" />
                <View className="ml-4 flex-1">
                  <Text className="font-semibold" style={{ color: colors.text }}>{circle.name}</Text>
                  <View className="flex-row items-center mt-1">
                    <Users size={14} color={colors.muted} />
                    <Text className="text-sm ml-1" style={{ color: colors.muted }}>{circle.memberCount} members</Text>
                    <Text className="text-sm ml-2" style={{ color: colors.muted }}>•</Text>
                    <Text className="text-sm ml-2" style={{ color: colors.muted }}>Active {getTimeAgo(circle.lastActivityAt)}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>

          <View className="px-4 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Grid3X3 size={20} color={colors.text} />
                <Text className="font-semibold text-lg ml-2" style={{ color: colors.text }}>Posts</Text>
              </View>
              <Text style={{ color: colors.muted }}>{userPosts.length} posts</Text>
            </View>
          </View>

          {userPosts.length > 0 ? (
            <View className="flex-row flex-wrap">
              {userPosts.map((post, index) => (
                <Pressable
                  key={post.id}
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  style={{ width: IMAGE_SIZE, height: IMAGE_SIZE, marginRight: (index + 1) % GRID_COLUMNS === 0 ? 0 : GRID_GAP, marginBottom: GRID_GAP }}
                >
                  <Image source={{ uri: post.imageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                </Pressable>
              ))}
            </View>
          ) : (
            <View className="items-center justify-center py-12">
              <Text style={{ color: colors.muted }}>No shared posts</Text>
              <Text className="text-sm mt-1" style={{ color: colors.muted }}>Posts will appear from shared circles</Text>
            </View>
          )}

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
