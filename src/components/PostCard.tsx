import React, { useState, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Heart, MessageCircle, MapPin } from 'lucide-react-native';
import type { Post } from '@/lib/store';
import { useAppStore } from '@/lib/store';
import { getTimeAgo, availableReactions } from '@/lib/mock-data';

type PostCardProps = {
  post: Post;
  onOpenComments: (postId: string) => void;
};

export function PostCard({ post, onOpenComments }: PostCardProps) {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const addReaction = useAppStore((s) => s.addReaction);
  const removeReaction = useAppStore((s) => s.removeReaction);

  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const heartScale = useSharedValue(1);
  const heartOpacity = useSharedValue(0);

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
    if (!userReaction) {
      addReaction(post.id, '❤️');
    }
    animateHeart();
  }, [userReaction, post.id, addReaction, animateHeart]);

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      runOnJS(handleDoubleTap)();
    });

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
    opacity: heartOpacity.value,
  }));

  const handleReaction = (emoji: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (userReaction?.emoji === emoji) {
      removeReaction(post.id);
    } else {
      addReaction(post.id, emoji);
    }
    setShowReactionPicker(false);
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
          {/* Heart animation overlay */}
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
            <Heart size={100} color="#fff" fill="#fff" />
          </Animated.View>
        </View>
      </GestureDetector>

      {/* Actions */}
      <View className="px-4 py-3">
        <View className="flex-row items-center">
          {/* Reaction button */}
          <Pressable
            onPress={() => setShowReactionPicker(!showReactionPicker)}
            onLongPress={() => setShowReactionPicker(true)}
            className="flex-row items-center mr-4"
          >
            {userReaction ? (
              <Text className="text-2xl">{userReaction.emoji}</Text>
            ) : (
              <Heart size={26} color="#fff" />
            )}
          </Pressable>

          {/* Comment button */}
          <Pressable
            onPress={() => onOpenComments(post.id)}
            className="flex-row items-center"
          >
            <MessageCircle size={26} color="#fff" />
          </Pressable>
        </View>

        {/* Reaction picker */}
        {showReactionPicker && (
          <View className="flex-row items-center bg-tribes-border rounded-full px-2 py-2 mt-2 self-start">
            {availableReactions.slice(0, 6).map((emoji) => (
              <Pressable
                key={emoji}
                onPress={() => handleReaction(emoji)}
                className={`px-2 py-1 rounded-full ${userReaction?.emoji === emoji ? 'bg-tribes-accent/30' : ''}`}
              >
                <Text className="text-xl">{emoji}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Reaction counts */}
        {Object.keys(reactionCounts).length > 0 && (
          <View className="flex-row items-center mt-2">
            {Object.entries(reactionCounts).map(([emoji, count]) => (
              <View
                key={emoji}
                className="flex-row items-center bg-tribes-border/50 rounded-full px-2 py-1 mr-2"
              >
                <Text className="text-sm">{emoji}</Text>
                <Text className="text-white text-sm ml-1">{count}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Caption */}
        {post.caption && (
          <View className="mt-2">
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
