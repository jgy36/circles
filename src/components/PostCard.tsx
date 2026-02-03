import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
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
import { getTimeAgo, availableReactions } from '@/lib/mock-data';

const { width } = Dimensions.get('window');

type PostCardProps = {
  post: Post;
  onOpenComments: (postId: string) => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PostCard({ post, onOpenComments }: PostCardProps) {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const addReaction = useAppStore((s) => s.addReaction);
  const removeReaction = useAppStore((s) => s.removeReaction);

  const [showReactionPicker, setShowReactionPicker] = useState(false);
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

  const handleDoubleTap = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const defaultEmoji = currentUser?.defaultReactionEmoji || '❤️';
    if (!userReaction) {
      addReaction(post.id, defaultEmoji);
    }
    animateHeart();
  }, [userReaction, post.id, addReaction, animateHeart, currentUser?.defaultReactionEmoji]);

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
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowReactionPicker(!showReactionPicker);
  };

  const handleOpenProfile = () => {
    router.push(`/user-profile?userId=${post.user.id}`);
  };

  // Group reactions by emoji
  const reactionCounts = post.reactions.reduce(
    (acc, r) => {
      acc[r.emoji] = (acc[r.emoji] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <View className="bg-tribes-card border-b border-tribes-border">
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
            <Text className="text-white font-semibold">
              {post.user.displayName}
            </Text>
            {post.vibeTag && (
              <View className="ml-2 flex-row items-center bg-tribes-accent/20 px-2 py-0.5 rounded-full">
                <Text className="text-xs">{post.vibeTag.emoji}</Text>
                <Text className="text-tribes-accent text-xs ml-1">
                  {post.vibeTag.text}
                </Text>
              </View>
            )}
          </View>
          <View className="flex-row items-center">
            <Text className="text-tribes-muted text-sm">
              {getTimeAgo(post.createdAt)}
            </Text>
            {post.location && (
              <>
                <Text className="text-tribes-muted text-sm mx-1">•</Text>
                <MapPin size={12} color="#78716C" />
                <Text className="text-tribes-muted text-sm ml-1">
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
            {/* Reaction button with animation */}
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
                  <Plus size={26} color="#fff" />
                </View>
              )}
            </AnimatedPressable>

            {/* Comment button */}
            <Pressable
              onPress={() => onOpenComments(post.id)}
              className="flex-row items-center"
            >
              <MessageCircle size={26} color="#fff" />
              {post.comments.length > 0 && (
                <Text className="text-white ml-2">{post.comments.length}</Text>
              )}
            </Pressable>
          </View>

          {/* Quick reaction counts inline */}
          {Object.keys(reactionCounts).length > 0 && (
            <View className="flex-row items-center">
              {Object.entries(reactionCounts).slice(0, 3).map(([emoji, count]) => (
                <Pressable
                  key={emoji}
                  onPress={() => handleReaction(emoji)}
                  className={`flex-row items-center rounded-full px-2 py-1 ml-1 ${
                    userReaction?.emoji === emoji ? 'bg-tribes-accent/30' : 'bg-tribes-border/50'
                  }`}
                >
                  <Text className="text-sm">{emoji}</Text>
                  <Text className="text-white text-sm ml-1">{count}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Improved Reaction picker */}
        {showReactionPicker && (
          <Animated.View
            entering={SlideInDown.duration(200).springify()}
            exiting={FadeOut.duration(100)}
            className="mt-3"
          >
            <View className="bg-tribes-bg border border-tribes-border rounded-2xl p-3">
              {/* Header */}
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-tribes-muted text-sm">React to this post</Text>
                <Pressable onPress={() => setShowReactionPicker(false)}>
                  <X size={16} color="#78716C" />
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
                      className={`w-12 h-12 items-center justify-center rounded-xl mb-2 ${
                        isSelected ? 'bg-tribes-accent/30' : 'bg-tribes-card'
                      }`}
                      style={{
                        borderWidth: isSelected ? 2 : 0,
                        borderColor: isSelected ? '#FF7B4A' : 'transparent',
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
                  <Text className="text-tribes-muted text-sm">Remove reaction</Text>
                </Pressable>
              )}
            </View>
          </Animated.View>
        )}

        {/* Caption */}
        {post.caption && (
          <View className="mt-3">
            <Text className="text-white">
              <Text className="font-semibold">{post.user.displayName}</Text>{' '}
              {post.caption}
            </Text>
          </View>
        )}

        {/* Comments preview */}
        {post.comments.length > 0 && (
          <Pressable onPress={() => onOpenComments(post.id)} className="mt-2">
            <Text className="text-tribes-muted">
              View all {post.comments.length} comments
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
