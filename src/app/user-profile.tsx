import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  MapPin,
  MessageCircle,
  Zap,
  Grid3X3,
  Users,
} from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { getTimeAgo, mockUsers } from '@/lib/mock-data';

const { width } = Dimensions.get('window');
const GRID_GAP = 2;
const GRID_COLUMNS = 3;
const IMAGE_SIZE = (width - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

export default function UserProfileScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams<{ userId: string }>();

  const posts = useAppStore((s) => s.posts);
  const circles = useAppStore((s) => s.circles);
  const currentUser = useAppStore((s) => s.currentUser);

  // Find user
  const user = useMemo(() => {
    return mockUsers.find((u) => u.id === userId);
  }, [userId]);

  // Get user's posts that are in shared circles
  const userPosts = useMemo(() => {
    if (!user) return [];
    // Get circles that both users share
    const sharedCircleIds = circles
      .filter(
        (c) =>
          c.members.some((m) => m.id === userId) &&
          c.members.some((m) => m.id === currentUser?.id)
      )
      .map((c) => c.id);

    return posts.filter(
      (p) => p.userId === userId && sharedCircleIds.includes(p.circleId)
    );
  }, [posts, circles, userId, currentUser?.id]);

  // Get shared circles
  const sharedCircles = useMemo(() => {
    if (!user) return [];
    return circles.filter(
      (c) =>
        c.members.some((m) => m.id === userId) &&
        c.members.some((m) => m.id === currentUser?.id)
    );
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
    router.push('/(tabs)/map');
  };

  const handleOpenCircle = (circleId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/circle-members?circleId=${circleId}`);
  };

  if (!user) {
    return (
      <View className="flex-1 bg-tribes-bg items-center justify-center">
        <Text className="text-white">User not found</Text>
        <Pressable onPress={handleBack} className="mt-4">
          <Text className="text-tribes-accent">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
          <Pressable onPress={handleBack} className="mr-4">
            <ArrowLeft size={24} color="#fff" />
          </Pressable>
          <Text className="text-white font-semibold text-lg">
            @{user.username}
          </Text>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Profile Header */}
          <View className="px-4 py-6 items-center">
            <Image
              source={{ uri: user.avatarUrl }}
              style={{ width: 100, height: 100, borderRadius: 50 }}
              contentFit="cover"
            />
            <Text className="text-white text-xl font-bold mt-4">
              {user.displayName}
            </Text>

            {/* Vibe Status */}
            {user.vibeStatus && (
              <View className="flex-row items-center bg-tribes-accent/20 px-4 py-2 rounded-full mt-3">
                <Text className="text-xl mr-2">{user.vibeStatus.emoji}</Text>
                <Text className="text-tribes-accent font-medium">
                  {user.vibeStatus.text}
                </Text>
              </View>
            )}
            {user.vibeStatus && (
              <Text className="text-tribes-muted text-sm mt-2">
                Last updated {getTimeAgo(user.vibeStatus.updatedAt)}
              </Text>
            )}
          </View>

          {/* Quick Actions */}
          <View className="flex-row justify-center px-4 mb-6" style={{ gap: 16 }}>
            {user.locationSharingEnabled && user.lastLocation && (
              <Pressable
                onPress={handleSeeOnMap}
                className="items-center bg-tribes-card border border-tribes-border rounded-2xl px-6 py-4"
              >
                <MapPin size={24} color="#FF7B4A" />
                <Text className="text-white text-sm mt-2">Map</Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleMessage}
              className="items-center bg-tribes-accent rounded-2xl px-6 py-4"
            >
              <MessageCircle size={24} color="#fff" />
              <Text className="text-white text-sm mt-2">Message</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
              className="items-center bg-tribes-card border border-tribes-border rounded-2xl px-6 py-4"
            >
              <Zap size={24} color="#FF7B4A" />
              <Text className="text-white text-sm mt-2">Vibe</Text>
            </Pressable>
          </View>

          {/* Shared Circles */}
          <View className="px-4 mb-6">
            <Text className="text-white font-semibold text-lg mb-3">
              In This Circle
            </Text>
            {sharedCircles.map((circle) => (
              <Pressable
                key={circle.id}
                onPress={() => handleOpenCircle(circle.id)}
                className="flex-row items-center bg-tribes-card border border-tribes-border rounded-2xl p-4 mb-3"
              >
                <Image
                  source={{ uri: circle.iconUrl }}
                  style={{ width: 48, height: 48, borderRadius: 24 }}
                  contentFit="cover"
                />
                <View className="ml-4 flex-1">
                  <Text className="text-white font-semibold">{circle.name}</Text>
                  <View className="flex-row items-center mt-1">
                    <Users size={14} color="#78716C" />
                    <Text className="text-tribes-muted text-sm ml-1">
                      {circle.memberCount} members
                    </Text>
                    <Text className="text-tribes-muted text-sm ml-2">•</Text>
                    <Text className="text-tribes-muted text-sm ml-2">
                      Active {getTimeAgo(circle.lastActivityAt)}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>

          {/* Posts Grid */}
          <View className="px-4 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Grid3X3 size={20} color="#fff" />
                <Text className="text-white font-semibold text-lg ml-2">
                  Posts
                </Text>
              </View>
              <Text className="text-tribes-muted">{userPosts.length} posts</Text>
            </View>
          </View>

          {/* Grid */}
          {userPosts.length > 0 ? (
            <View className="flex-row flex-wrap">
              {userPosts.map((post, index) => (
                <Pressable
                  key={post.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={{
                    width: IMAGE_SIZE,
                    height: IMAGE_SIZE,
                    marginRight: (index + 1) % GRID_COLUMNS === 0 ? 0 : GRID_GAP,
                    marginBottom: GRID_GAP,
                  }}
                >
                  <Image
                    source={{ uri: post.imageUrl }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                  />
                </Pressable>
              ))}
            </View>
          ) : (
            <View className="items-center justify-center py-12">
              <Text className="text-tribes-muted">No shared posts</Text>
              <Text className="text-tribes-muted text-sm mt-1">
                Posts will appear from shared circles
              </Text>
            </View>
          )}

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
