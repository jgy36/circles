import React, { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { X, Crown, MessageCircle } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { getTimeAgo } from '@/lib/mock-data';
import type { User } from '@/lib/store';

export default function CircleMembersScreen() {
  const router = useRouter();
  const { circleId } = useLocalSearchParams<{ circleId: string }>();

  const circles = useAppStore((s) => s.circles);
  const currentUser = useAppStore((s) => s.currentUser);

  const circle = useMemo(() => {
    return circles.find((c) => c.id === circleId);
  }, [circles, circleId]);

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleOpenProfile = (userId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (userId === currentUser?.id) {
      router.push('/(tabs)/profile');
    } else {
      router.push(`/user-profile?userId=${userId}`);
    }
  };

  const handleMessage = (userId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/chat?type=dm&userId=${userId}`);
  };

  const renderMember = ({ item, index }: { item: User; index: number }) => {
    const isCurrentUser = item.id === currentUser?.id;

    return (
      <Pressable
        onPress={() => handleOpenProfile(item.id)}
        className="flex-row items-center px-4 py-3 border-b border-tribes-border active:bg-tribes-card/50"
      >
        <View className="relative">
          <Image
            source={{ uri: item.avatarUrl }}
            style={{ width: 48, height: 48, borderRadius: 24 }}
            contentFit="cover"
          />
          {index === 0 && (
            <View className="absolute -top-1 -right-1 bg-tribes-warning rounded-full p-1">
              <Crown size={10} color="#fff" />
            </View>
          )}
        </View>

        <View className="ml-4 flex-1">
          <View className="flex-row items-center">
            <Text className="text-white font-semibold">
              {item.displayName}
              {isCurrentUser && (
                <Text className="text-tribes-muted font-normal"> (you)</Text>
              )}
            </Text>
          </View>
          <Text className="text-tribes-muted text-sm">@{item.username}</Text>
          {item.vibeStatus && (
            <View className="flex-row items-center mt-1">
              <Text className="text-sm">{item.vibeStatus.emoji}</Text>
              <Text className="text-tribes-accent text-xs ml-1">
                {item.vibeStatus.text}
              </Text>
            </View>
          )}
        </View>

        {!isCurrentUser && (
          <Pressable
            onPress={() => handleMessage(item.id)}
            className="w-10 h-10 rounded-full bg-tribes-card border border-tribes-border items-center justify-center"
          >
            <MessageCircle size={18} color="#FF7B4A" />
          </Pressable>
        )}
      </Pressable>
    );
  };

  if (!circle) {
    return (
      <View className="flex-1 bg-tribes-bg items-center justify-center">
        <Text className="text-white">Circle not found</Text>
        <Pressable onPress={handleClose} className="mt-4">
          <Text className="text-tribes-accent">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-tribes-border">
          <View className="w-10" />
          <View className="items-center">
            <Text className="text-white font-semibold text-lg">
              {circle.name}
            </Text>
            <Text className="text-tribes-muted text-sm">
              {circle.memberCount} members
            </Text>
          </View>
          <Pressable onPress={handleClose}>
            <X size={24} color="#fff" />
          </Pressable>
        </View>

        {/* Circle Info */}
        <View className="px-4 py-4 border-b border-tribes-border">
          <View className="flex-row items-center">
            <Image
              source={{ uri: circle.iconUrl }}
              style={{ width: 60, height: 60, borderRadius: 30 }}
              contentFit="cover"
            />
            <View className="ml-4 flex-1">
              <Text className="text-tribes-muted text-sm">
                Created {getTimeAgo(circle.createdAt)}
              </Text>
              <Text className="text-tribes-muted text-sm">
                Last active {getTimeAgo(circle.lastActivityAt)}
              </Text>
            </View>
          </View>
        </View>

        {/* Members List */}
        <FlashList
          data={circle.members}
          renderItem={renderMember}
          estimatedItemSize={70}
          ListHeaderComponent={
            <View className="px-4 py-3 bg-tribes-card/50">
              <Text className="text-tribes-muted text-sm font-medium">
                Members
              </Text>
            </View>
          }
          keyExtractor={(item) => item.id}
        />
      </SafeAreaView>
    </View>
  );
}
