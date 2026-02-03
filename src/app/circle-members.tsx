import React, { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { X, Crown, MessageCircle } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';
import { getTimeAgo } from '@/lib/mock-data';
import type { User } from '@/lib/store';

export default function CircleMembersScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { circleId } = useLocalSearchParams<{ circleId: string }>();

  const circles = useAppStore((s) => s.circles);
  const currentUser = useAppStore((s) => s.currentUser);

  const circle = useMemo(() => circles.find((c) => c.id === circleId), [circles, circleId]);

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleOpenProfile = (userId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (userId === currentUser?.id) router.push('/(tabs)/profile');
    else router.push(`/user-profile?userId=${userId}`);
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
        className="flex-row items-center px-4 py-3 border-b active:opacity-70"
        style={{ borderColor: colors.border }}
      >
        <View className="relative">
          <Image source={{ uri: item.avatarUrl }} style={{ width: 48, height: 48, borderRadius: 24 }} contentFit="cover" />
          {index === 0 && (
            <View className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-1">
              <Crown size={10} color="#fff" />
            </View>
          )}
        </View>

        <View className="ml-4 flex-1">
          <View className="flex-row items-center">
            <Text className="font-semibold" style={{ color: colors.text }}>
              {item.displayName}
              {isCurrentUser && <Text style={{ color: colors.muted }} className="font-normal"> (you)</Text>}
            </Text>
          </View>
          <Text className="text-sm" style={{ color: colors.muted }}>@{item.username}</Text>
          {item.vibeStatus && (
            <View className="flex-row items-center mt-1">
              <Text className="text-sm">{item.vibeStatus.emoji}</Text>
              <Text className="text-xs ml-1" style={{ color: colors.accent }}>{item.vibeStatus.text}</Text>
            </View>
          )}
        </View>

        {!isCurrentUser && (
          <Pressable
            onPress={() => handleMessage(item.id)}
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
          >
            <MessageCircle size={18} color={colors.accent} />
          </Pressable>
        )}
      </Pressable>
    );
  };

  if (!circle) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>Circle not found</Text>
        <Pressable onPress={handleClose} className="mt-4">
          <Text style={{ color: colors.accent }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="flex-row items-center justify-between px-4 py-3 border-b" style={{ borderColor: colors.border }}>
          <View className="w-10" />
          <View className="items-center">
            <Text className="font-semibold text-lg" style={{ color: colors.text }}>{circle.name}</Text>
            <Text className="text-sm" style={{ color: colors.muted }}>{circle.memberCount} members</Text>
          </View>
          <Pressable onPress={handleClose}>
            <X size={24} color={colors.text} />
          </Pressable>
        </View>

        <View className="px-4 py-4 border-b" style={{ borderColor: colors.border }}>
          <View className="flex-row items-center">
            <Image source={{ uri: circle.iconUrl }} style={{ width: 60, height: 60, borderRadius: 30 }} contentFit="cover" />
            <View className="ml-4 flex-1">
              <Text className="text-sm" style={{ color: colors.muted }}>Created {getTimeAgo(circle.createdAt)}</Text>
              <Text className="text-sm" style={{ color: colors.muted }}>Last active {getTimeAgo(circle.lastActivityAt)}</Text>
            </View>
          </View>
        </View>

        <FlashList
          data={circle.members}
          renderItem={renderMember}
          estimatedItemSize={70}
          ListHeaderComponent={
            <View className="px-4 py-3" style={{ backgroundColor: `${colors.card}80` }}>
              <Text className="text-sm font-medium" style={{ color: colors.muted }}>Members</Text>
            </View>
          }
          keyExtractor={(item) => item.id}
        />
      </SafeAreaView>
    </View>
  );
}
