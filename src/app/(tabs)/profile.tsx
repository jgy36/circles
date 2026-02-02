import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Settings, MapPin, MessageCircle, Zap, Grid3X3 } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { getTimeAgo } from '@/lib/mock-data';

const { width } = Dimensions.get('window');
const GRID_GAP = 2;
const GRID_COLUMNS = 3;
const IMAGE_SIZE = (width - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

export default function ProfileScreen() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const posts = useAppStore((s) => s.posts);
  const circles = useAppStore((s) => s.circles);

  // Get user's posts
  const userPosts = useMemo(() => {
    return posts.filter((p) => p.userId === currentUser?.id);
  }, [posts, currentUser?.id]);

  // Get user's circles
  const userCircles = useMemo(() => {
    return circles.filter((c) =>
      c.members.some((m) => m.id === currentUser?.id)
    );
  }, [circles, currentUser?.id]);

  const handleOpenSettings = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/settings');
  };

  const handleOpenCircleMembers = (circleId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/circle-members?circleId=${circleId}`);
  };

  if (!currentUser) {
    return (
      <View className="flex-1 bg-tribes-bg items-center justify-center">
        <Text className="text-white">Loading...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-tribes-border">
          <Text className="text-2xl font-bold text-white">
            @{currentUser.username}
          </Text>
          <Pressable
            onPress={handleOpenSettings}
            className="w-10 h-10 rounded-full bg-tribes-card items-center justify-center"
          >
            <Settings size={20} color="#fff" />
          </Pressable>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Profile Header */}
          <View className="px-4 py-6 items-center">
            <Image
              source={{ uri: currentUser.avatarUrl }}
              style={{ width: 100, height: 100, borderRadius: 50 }}
              contentFit="cover"
            />
            <Text className="text-white text-xl font-bold mt-4">
              {currentUser.displayName}
            </Text>

            {/* Vibe Status */}
            {currentUser.vibeStatus && (
              <View className="flex-row items-center bg-tribes-accent/20 px-4 py-2 rounded-full mt-3">
                <Text className="text-xl mr-2">
                  {currentUser.vibeStatus.emoji}
                </Text>
                <Text className="text-tribes-accent font-medium">
                  {currentUser.vibeStatus.text}
                </Text>
              </View>
            )}
            {currentUser.vibeStatus && (
              <Text className="text-tribes-muted text-sm mt-2">
                Last updated {getTimeAgo(currentUser.vibeStatus.updatedAt)}
              </Text>
            )}
          </View>

          {/* Quick Actions */}
          <View className="flex-row justify-center px-4 mb-6" style={{ gap: 16 }}>
            <Pressable
              onPress={() => router.push('/(tabs)/map')}
              className="items-center bg-tribes-card border border-tribes-border rounded-2xl px-6 py-4"
            >
              <MapPin size={24} color="#FF7B4A" />
              <Text className="text-white text-sm mt-2">Map</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(tabs)/circles')}
              className="items-center bg-tribes-card border border-tribes-border rounded-2xl px-6 py-4"
            >
              <MessageCircle size={24} color="#FF7B4A" />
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

          {/* My Circles */}
          <View className="px-4 mb-6">
            <Text className="text-white font-semibold text-lg mb-3">
              My Circles
            </Text>
            <View className="flex-row flex-wrap" style={{ gap: 12 }}>
              {userCircles.map((circle) => (
                <Pressable
                  key={circle.id}
                  onPress={() => handleOpenCircleMembers(circle.id)}
                  className="bg-tribes-card border border-tribes-border rounded-2xl p-4"
                  style={{ width: (width - 32 - 12) / 2 }}
                >
                  <View className="flex-row items-center mb-2">
                    <Image
                      source={{ uri: circle.iconUrl }}
                      style={{ width: 40, height: 40, borderRadius: 20 }}
                      contentFit="cover"
                    />
                    <View className="ml-3 flex-1">
                      <Text
                        className="text-white font-semibold"
                        numberOfLines={1}
                      >
                        {circle.name}
                      </Text>
                      <Text className="text-tribes-muted text-xs">
                        {circle.memberCount} members
                      </Text>
                    </View>
                  </View>
                  <Text className="text-tribes-muted text-xs">
                    Active {getTimeAgo(circle.lastActivityAt)}
                  </Text>
                </Pressable>
              ))}
            </View>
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
              <Text className="text-tribes-muted">
                {userPosts.length} posts
              </Text>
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
              <Text className="text-tribes-muted">No posts yet</Text>
              <Text className="text-tribes-muted text-sm mt-1">
                Share your first moment with your circles
              </Text>
            </View>
          )}

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
