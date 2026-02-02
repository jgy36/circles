import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { X, Send } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { getTimeAgo } from '@/lib/mock-data';
import type { Comment } from '@/lib/store';

export default function CommentsScreen() {
  const router = useRouter();
  const { postId } = useLocalSearchParams<{ postId: string }>();

  const posts = useAppStore((s) => s.posts);
  const addComment = useAppStore((s) => s.addComment);
  const currentUser = useAppStore((s) => s.currentUser);

  const [commentText, setCommentText] = useState('');
  const inputRef = useRef<TextInput>(null);

  const post = posts.find((p) => p.id === postId);

  useEffect(() => {
    // Focus input after modal opens
    setTimeout(() => {
      inputRef.current?.focus();
    }, 300);
  }, []);

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleSendComment = () => {
    if (!commentText.trim() || !postId) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addComment(postId, commentText.trim());
    setCommentText('');
  };

  const handleOpenProfile = (userId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/user-profile?userId=${userId}`);
  };

  const renderComment = ({ item }: { item: Comment }) => (
    <Pressable
      onPress={() => handleOpenProfile(item.userId)}
      className="flex-row px-4 py-3"
    >
      <Image
        source={{ uri: item.user.avatarUrl }}
        style={{ width: 40, height: 40, borderRadius: 20 }}
        contentFit="cover"
      />
      <View className="ml-3 flex-1">
        <View className="flex-row items-center">
          <Text className="text-white font-semibold">
            {item.user.displayName}
          </Text>
          <Text className="text-tribes-muted text-xs ml-2">
            {getTimeAgo(item.createdAt)}
          </Text>
        </View>
        <Text className="text-white mt-1">{item.text}</Text>
      </View>
    </Pressable>
  );

  if (!post) {
    return (
      <View className="flex-1 bg-tribes-bg items-center justify-center">
        <Text className="text-white">Post not found</Text>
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
          <Text className="text-white font-semibold text-lg">Comments</Text>
          <Pressable onPress={handleClose}>
            <X size={24} color="#fff" />
          </Pressable>
        </View>

        {/* Comments List */}
        <View className="flex-1">
          <FlashList
            data={post.comments}
            renderItem={renderComment}
            estimatedItemSize={80}
            ListEmptyComponent={
              <View className="items-center justify-center py-20">
                <Text className="text-tribes-muted text-lg">No comments yet</Text>
                <Text className="text-tribes-muted text-sm mt-2">
                  Be the first to comment!
                </Text>
              </View>
            }
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        </View>

        {/* Input */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={10}
        >
          <SafeAreaView edges={['bottom']}>
            <View className="flex-row items-center px-4 py-3 border-t border-tribes-border bg-tribes-bg">
              {currentUser && (
                <Image
                  source={{ uri: currentUser.avatarUrl }}
                  style={{ width: 36, height: 36, borderRadius: 18 }}
                  contentFit="cover"
                />
              )}
              <TextInput
                ref={inputRef}
                className="flex-1 bg-tribes-card border border-tribes-border rounded-full px-4 py-2 text-white mx-3"
                placeholder="Add a comment..."
                placeholderTextColor="#78716C"
                value={commentText}
                onChangeText={setCommentText}
                multiline
                maxLength={500}
              />
              <Pressable
                onPress={handleSendComment}
                disabled={!commentText.trim()}
                className={`w-10 h-10 rounded-full items-center justify-center ${
                  commentText.trim() ? 'bg-tribes-accent' : 'bg-tribes-card'
                }`}
              >
                <Send
                  size={18}
                  color={commentText.trim() ? '#fff' : '#78716C'}
                />
              </Pressable>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
