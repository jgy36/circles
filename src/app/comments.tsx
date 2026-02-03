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
import { useTheme } from '@/lib/theme-context';
import { getTimeAgo } from '@/lib/mock-data';
import type { Comment } from '@/lib/store';

export default function CommentsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { postId } = useLocalSearchParams<{ postId: string }>();

  const posts = useAppStore((s) => s.posts);
  const addComment = useAppStore((s) => s.addComment);
  const currentUser = useAppStore((s) => s.currentUser);

  const [commentText, setCommentText] = useState('');
  const inputRef = useRef<TextInput>(null);

  const post = posts.find((p) => p.id === postId);

  useEffect(() => {
    setTimeout(() => { inputRef.current?.focus(); }, 300);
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
    <Pressable onPress={() => handleOpenProfile(item.userId)} className="flex-row px-4 py-3">
      <Image source={{ uri: item.user.avatarUrl }} style={{ width: 40, height: 40, borderRadius: 20 }} contentFit="cover" />
      <View className="ml-3 flex-1">
        <View className="flex-row items-center">
          <Text className="font-semibold" style={{ color: colors.text }}>{item.user.displayName}</Text>
          <Text className="text-xs ml-2" style={{ color: colors.muted }}>{getTimeAgo(item.createdAt)}</Text>
        </View>
        <Text className="mt-1" style={{ color: colors.text }}>{item.text}</Text>
      </View>
    </Pressable>
  );

  if (!post) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>Post not found</Text>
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
          <Text className="font-semibold text-lg" style={{ color: colors.text }}>Comments</Text>
          <Pressable onPress={handleClose}>
            <X size={24} color={colors.text} />
          </Pressable>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
          keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        >
          <View className="flex-1">
            <FlashList
              data={post.comments}
              renderItem={renderComment}
              estimatedItemSize={80}
              ListEmptyComponent={
                <View className="items-center justify-center py-20">
                  <Text className="text-lg" style={{ color: colors.muted }}>No comments yet</Text>
                  <Text className="text-sm mt-2" style={{ color: colors.muted }}>Be the first to comment!</Text>
                </View>
              }
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          </View>

          <SafeAreaView edges={['bottom']}>
            <View className="flex-row items-center px-4 py-3 border-t" style={{ backgroundColor: colors.bg, borderColor: colors.border }}>
              {currentUser && (
                <Image source={{ uri: currentUser.avatarUrl }} style={{ width: 36, height: 36, borderRadius: 18 }} contentFit="cover" />
              )}
              <TextInput
                ref={inputRef}
                className="flex-1 rounded-full px-4 py-2 mx-3"
                placeholder="Add a comment..."
                placeholderTextColor={colors.muted}
                value={commentText}
                onChangeText={setCommentText}
                multiline
                maxLength={500}
                style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, color: colors.text }}
              />
              <Pressable
                onPress={handleSendComment}
                disabled={!commentText.trim()}
                className="w-10 h-10 rounded-full items-center justify-center"
                style={{ backgroundColor: commentText.trim() ? colors.accent : colors.card }}
              >
                <Send size={18} color={commentText.trim() ? '#fff' : colors.muted} />
              </Pressable>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
