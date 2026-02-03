import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, Dimensions, Modal, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  runOnJS,
  FadeIn,
  FadeOut,
  SlideInDown,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Plus, MessageCircle, MapPin, X } from 'lucide-react-native';
import type { Post } from '@/lib/store';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';
import { getTimeAgo, availableReactions, mockUsers } from '@/lib/mock-data';

const { width } = Dimensions.get('window');

type PostCardProps = {
  post: Post;
  onOpenComments: (postId: string) => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PostCard({ post, onOpenComments }: PostCardProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const currentUser = useAppStore((s) => s.currentUser);
  const addReaction = useAppStore((s) => s.addReaction);
  const removeReaction = useAppStore((s) => s.removeReaction);

  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showReactorsModal, setShowReactorsModal] = useState(false);
  const heartScale = useSharedValue(1);
  const heartOpacity = useSharedValue(0);
  const reactionButtonScale = useSharedValue(1);

  const userReaction = post.reactions.find((r) => r.userId === currentUser?.id);

  const animateHeart = useCallback(() => {
    heartOpacity.value = 1;
    heartScale.value = withSequence(
      withSpring(1.4, { damping: 2 }),
      withSpring(1, { damping: 4 }),
      withSpring(0, { damping: 8 })
    );
    setTimeout(() => {
      heartOpacity.value = 0;
    }, 600);
  }, []);

  // Check if this is the current user's own post
  const isOwnPost = post.userId === currentUser?.id;

  const handleDoubleTap = useCallback(() => {
    // Don't allow reacting to your own post
    if (isOwnPost) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const defaultEmoji = currentUser?.defaultReactionEmoji || '❤️';
    if (!userReaction) {
      addReaction(post.id, defaultEmoji);
    }
    animateHeart();
  }, [userReaction, post.id, addReaction, animateHeart, currentUser?.defaultReactionEmoji, isOwnPost]);

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      runOnJS(handleDoubleTap)();
    });

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
    opacity: heartOpacity.value,
  }));

  const reactionButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reactionButtonScale.value }],
  }));

  const handleReaction = (emoji: string) => {
    // Don't allow reacting to your own post
    if (isOwnPost) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Animate the button
    reactionButtonScale.value = withSequence(
      withSpring(1.3, { damping: 2 }),
      withSpring(1, { damping: 4 })
    );

    if (userReaction?.emoji === emoji) {
      removeReaction(post.id);
    } else {
      addReaction(post.id, emoji);
    }
    setShowReactionPicker(false);
  };

  const handleTogglePicker = () => {
    // Don't show picker for own posts
    if (isOwnPost) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowReactionPicker(!showReactionPicker);
  };

  const handleOpenProfile = () => {
    router.push(`/user-profile?userId=${post.user.id}`);
  };

  const handleShowReactors = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowReactorsModal(true);
  };

  // Group reactions by emoji
  const reactionCounts = post.reactions.reduce(
    (acc, r) => {
      acc[r.emoji] = (acc[r.emoji] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  // Get unique reactors for the modal
  const reactors = post.reactions;

  return (
    <View style={{ backgroundColor: colors.card, borderBottomWidth: 1, borderColor: colors.border }}>
      {/* Header */}
      <Pressable
        onPress={handleOpenProfile}
        className="flex-row items-center px-4 py-3"
      >
        <Image
          source={{ uri: post.user.avatarUrl }}
          style={{ width: 40, height: 40, borderRadius: 20 }}
          contentFit="cover"
        />
        <View className="ml-3 flex-1">
          <View className="flex-row items-center">
            <Text style={{ color: colors.text }} className="font-semibold">
              {post.user.displayName}
            </Text>
            {post.vibeTag && (
              <View className="ml-2 flex-row items-center px-2 py-0.5 rounded-full" style={{ backgroundColor: `${colors.accent}20` }}>
                <Text className="text-xs">{post.vibeTag.emoji}</Text>
                <Text style={{ color: colors.accent }} className="text-xs ml-1">
                  {post.vibeTag.text}
                </Text>
              </View>
            )}
          </View>
          <View className="flex-row items-center">
            <Text style={{ color: colors.muted }} className="text-sm">
              {getTimeAgo(post.createdAt)}
            </Text>
            {post.location && (
              <>
                <Text style={{ color: colors.muted }} className="text-sm mx-1">•</Text>
                <MapPin size={12} color={colors.muted} />
                <Text style={{ color: colors.muted }} className="text-sm ml-1">
                  {post.location}
                </Text>
              </>
            )}
          </View>
        </View>
      </Pressable>

      {/* Image */}
      <GestureDetector gesture={doubleTapGesture}>
        <View className="relative">
          <Image
            source={{ uri: post.imageUrl }}
            style={{ width: '100%', aspectRatio: 1 }}
            contentFit="cover"
          />
          {/* Reaction animation overlay */}
          <Animated.View
            style={[
              heartAnimatedStyle,
              {
                position: 'absolute',
                top: '50%',
                left: '50%',
                marginTop: -50,
                marginLeft: -50,
              },
            ]}
          >
            <Text style={{ fontSize: 80 }}>{currentUser?.defaultReactionEmoji || '❤️'}</Text>
          </Animated.View>
        </View>
      </GestureDetector>

      {/* Actions */}
      <View className="px-4 py-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            {/* Reaction button with animation - hidden for own posts */}
            {!isOwnPost && (
              <AnimatedPressable
                onPress={handleTogglePicker}
                onLongPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setShowReactionPicker(true);
                }}
                style={reactionButtonAnimatedStyle}
                className="flex-row items-center mr-4"
              >
                {userReaction ? (
                  <View className="w-8 h-8 items-center justify-center">
                    <Text className="text-2xl">{userReaction.emoji}</Text>
                  </View>
                ) : (
                  <View className="w-8 h-8 items-center justify-center">
                    <Text className="text-2xl">{currentUser?.defaultReactionEmoji || '❤️'}</Text>
                  </View>
                )}
              </AnimatedPressable>
            )}

            {/* Comment button */}
            <Pressable
              onPress={() => onOpenComments(post.id)}
              className="flex-row items-center"
            >
              <MessageCircle size={26} color={colors.text} />
              {post.comments.length > 0 && (
                <Text style={{ color: colors.text }} className="ml-2">{post.comments.length}</Text>
              )}
            </Pressable>
          </View>

          {/* Quick reaction counts inline - tappable to see reactors */}
          {Object.keys(reactionCounts).length > 0 && (
            <Pressable onPress={handleShowReactors} className="flex-row items-center">
              {Object.entries(reactionCounts).slice(0, 3).map(([emoji, count]) => (
                <Pressable
                  key={emoji}
                  onPress={() => handleReaction(emoji)}
                  className="flex-row items-center rounded-full px-2 py-1 ml-1"
                  style={{
                    backgroundColor: userReaction?.emoji === emoji ? `${colors.accent}30` : `${colors.border}50`,
                  }}
                >
                  <Text className="text-sm">{emoji}</Text>
                  <Text style={{ color: colors.text }} className="text-sm ml-1">{count}</Text>
                </Pressable>
              ))}
            </Pressable>
          )}
        </View>

        {/* Improved Reaction picker */}
        {showReactionPicker && (
          <Animated.View
            entering={SlideInDown.duration(200).springify()}
            exiting={FadeOut.duration(100)}
            className="mt-3"
          >
            <View className="rounded-2xl p-3" style={{ backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border }}>
              {/* Header */}
              <View className="flex-row items-center justify-between mb-3">
                <Text style={{ color: colors.muted }} className="text-sm">React to this post</Text>
                <Pressable onPress={() => setShowReactionPicker(false)}>
                  <X size={16} color={colors.muted} />
                </Pressable>
              </View>

              {/* Emoji grid - 2 rows */}
              <View className="flex-row flex-wrap justify-between">
                {availableReactions.map((emoji, index) => {
                  const isSelected = userReaction?.emoji === emoji;
                  return (
                    <Pressable
                      key={emoji}
                      onPress={() => handleReaction(emoji)}
                      className="w-12 h-12 items-center justify-center rounded-xl mb-2"
                      style={{
                        backgroundColor: isSelected ? `${colors.accent}30` : colors.card,
                        borderWidth: isSelected ? 2 : 0,
                        borderColor: isSelected ? colors.accent : 'transparent',
                      }}
                    >
                      <Text className="text-2xl">{emoji}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Remove reaction button */}
              {userReaction && (
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    removeReaction(post.id);
                    setShowReactionPicker(false);
                  }}
                  className="mt-2 py-2 items-center"
                >
                  <Text style={{ color: colors.muted }} className="text-sm">Remove reaction</Text>
                </Pressable>
              )}
            </View>
          </Animated.View>
        )}

        {/* Caption */}
        {post.caption && (
          <View className="mt-3">
            <Text style={{ color: colors.text }}>
              <Text className="font-semibold">{post.user.displayName}</Text>{' '}
              {post.caption}
            </Text>
          </View>
        )}

        {/* Comments preview */}
        {post.comments.length > 0 && (
          <Pressable onPress={() => onOpenComments(post.id)} className="mt-2">
            <Text style={{ color: colors.muted }}>
              View all {post.comments.length} comments
            </Text>
          </Pressable>
        )}
      </View>

      {/* Reactors Modal - Instagram-style */}
      <Modal
        visible={showReactorsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowReactorsModal(false)}
      >
        <Pressable
          className="flex-1 justify-end"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onPress={() => setShowReactorsModal(false)}
        >
          <Pressable
            className="rounded-t-3xl p-4"
            style={{ backgroundColor: colors.card, maxHeight: '70%' }}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Handle bar */}
            <View className="w-10 h-1 rounded-full self-center mb-4" style={{ backgroundColor: colors.border }} />

            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
              <Text style={{ color: colors.text }} className="text-lg font-semibold">Reactions</Text>
              <Pressable onPress={() => setShowReactorsModal(false)}>
                <X size={24} color={colors.muted} />
              </Pressable>
            </View>

            {/* Reaction summary */}
            <View className="flex-row flex-wrap mb-4" style={{ gap: 8 }}>
              {Object.entries(reactionCounts).map(([emoji, count]) => (
                <View
                  key={emoji}
                  className="flex-row items-center px-3 py-2 rounded-full"
                  style={{ backgroundColor: colors.bg }}
                >
                  <Text className="text-lg">{emoji}</Text>
                  <Text style={{ color: colors.text }} className="ml-2 font-medium">{count}</Text>
                </View>
              ))}
            </View>

            {/* Reactors list */}
            <ScrollView showsVerticalScrollIndicator={false}>
              {reactors.map((reaction, index) => {
                const user = mockUsers.find(u => u.id === reaction.userId);
                if (!user) return null;
                return (
                  <Pressable
                    key={`${reaction.userId}-${index}`}
                    onPress={() => {
                      setShowReactorsModal(false);
                      router.push(`/user-profile?userId=${reaction.userId}`);
                    }}
                    className="flex-row items-center py-3 border-b"
                    style={{ borderColor: colors.border }}
                  >
                    <Image
                      source={{ uri: user.avatarUrl }}
                      style={{ width: 44, height: 44, borderRadius: 22 }}
                      contentFit="cover"
                    />
                    <View className="ml-3 flex-1">
                      <Text style={{ color: colors.text }} className="font-semibold">
                        {user.displayName}
                      </Text>
                      <Text style={{ color: colors.muted }} className="text-sm">
                        @{user.username}
                      </Text>
                    </View>
                    <Text className="text-2xl">{reaction.emoji}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Empty state */}
            {reactors.length === 0 && (
              <View className="items-center py-8">
                <Text style={{ color: colors.muted }}>No reactions yet</Text>
              </View>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
