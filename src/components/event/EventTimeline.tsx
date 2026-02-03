import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Plus, MapPin, X, Heart } from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore, CircleEvent, EventPost } from '@/lib/store';
import { getTimeAgo } from '@/lib/mock-data';

type EventTimelineProps = {
  event: CircleEvent;
};

export function EventTimeline({ event }: EventTimelineProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const currentUser = useAppStore((s) => s.currentUser);
  const addEventPost = useAppStore((s) => s.addEventPost);
  const addEventReaction = useAppStore((s) => s.addEventReaction);
  const removeEventReaction = useAppStore((s) => s.removeEventReaction);

  const [showAddModal, setShowAddModal] = useState(false);
  const [caption, setCaption] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const sortedPosts = [...event.posts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
      setShowAddModal(true);
    }
  };

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
      setShowAddModal(true);
    }
  };

  const handlePost = () => {
    if (!selectedImage) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addEventPost(event.id, selectedImage, 'image', caption || undefined);
    setSelectedImage(null);
    setCaption('');
    setShowAddModal(false);
  };

  const handleReaction = (post: EventPost) => {
    if (post.userId === currentUser?.id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const userReaction = post.reactions.find((r) => r.userId === currentUser?.id);
    if (userReaction) {
      removeEventReaction(event.id, post.id);
    } else {
      addEventReaction(event.id, post.id, '❤️');
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Timeline entries */}
        {sortedPosts.length === 0 ? (
          <View className="items-center justify-center py-20">
            <Camera size={48} color={colors.muted} />
            <Text className="text-lg font-medium mt-4" style={{ color: colors.text }}>
              No posts yet
            </Text>
            <Text className="text-center mt-2 px-8" style={{ color: colors.muted }}>
              Be the first to share a moment from this event!
            </Text>
          </View>
        ) : (
          <View className="px-4 py-4">
            {sortedPosts.map((post, index) => {
              const userReaction = post.reactions.find((r) => r.userId === currentUser?.id);
              return (
                <View key={post.id} className="mb-6">
                  {/* Time marker */}
                  <View className="flex-row items-center mb-3">
                    <View
                      className="w-2 h-2 rounded-full mr-3"
                      style={{ backgroundColor: colors.accent }}
                    />
                    <Text className="text-sm" style={{ color: colors.muted }}>
                      {formatTime(post.createdAt)} — {post.user.displayName} added a{' '}
                      {post.mediaType === 'image' ? 'photo' : 'video'}
                    </Text>
                  </View>

                  {/* Post card */}
                  <View
                    className="rounded-2xl overflow-hidden"
                    style={{ backgroundColor: colors.card }}
                  >
                    {/* User header */}
                    <Pressable
                      onPress={() => router.push(`/user-profile?userId=${post.userId}`)}
                      className="flex-row items-center p-3"
                    >
                      <Image
                        source={{ uri: post.user.avatarUrl }}
                        style={{ width: 36, height: 36, borderRadius: 18 }}
                        contentFit="cover"
                      />
                      <View className="ml-3">
                        <Text className="font-semibold" style={{ color: colors.text }}>
                          {post.user.displayName}
                        </Text>
                        <Text className="text-xs" style={{ color: colors.muted }}>
                          {getTimeAgo(post.createdAt)}
                        </Text>
                      </View>
                    </Pressable>

                    {/* Image */}
                    <Pressable onPress={() => handleReaction(post)}>
                      <Image
                        source={{ uri: post.mediaUrl }}
                        style={{ width: '100%', aspectRatio: 1 }}
                        contentFit="cover"
                      />
                    </Pressable>

                    {/* Actions */}
                    <View className="p-3">
                      <View className="flex-row items-center justify-between">
                        <Pressable
                          onPress={() => handleReaction(post)}
                          className="flex-row items-center"
                        >
                          <Heart
                            size={24}
                            color={userReaction ? '#EF4444' : colors.text}
                            fill={userReaction ? '#EF4444' : 'transparent'}
                          />
                          {post.reactions.length > 0 && (
                            <Text className="ml-2" style={{ color: colors.text }}>
                              {post.reactions.length}
                            </Text>
                          )}
                        </Pressable>

                        {post.location && (
                          <View className="flex-row items-center">
                            <MapPin size={14} color={colors.muted} />
                            <Text className="text-sm ml-1" style={{ color: colors.muted }}>
                              {post.location}
                            </Text>
                          </View>
                        )}
                      </View>

                      {post.caption && (
                        <Text className="mt-2" style={{ color: colors.text }}>
                          <Text className="font-semibold">{post.user.displayName}</Text>{' '}
                          {post.caption}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View className="h-24" />
      </ScrollView>

      {/* Add Post Button */}
      {event.status === 'active' && (
        <View className="absolute bottom-6 right-4 left-4 flex-row justify-end" style={{ gap: 12 }}>
          <Pressable
            onPress={handleTakePhoto}
            className="w-14 h-14 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
          >
            <Camera size={24} color={colors.accent} />
          </Pressable>
          <Pressable
            onPress={handlePickImage}
            className="w-14 h-14 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.accent }}
          >
            <Plus size={28} color="#fff" />
          </Pressable>
        </View>
      )}

      {/* Add Post Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
        >
          <Pressable
            className="flex-1"
            onPress={() => {
              setShowAddModal(false);
              setSelectedImage(null);
              setCaption('');
            }}
          />
          <View
            className="rounded-t-3xl p-4"
            style={{ backgroundColor: colors.card, maxHeight: '80%' }}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold" style={{ color: colors.text }}>
                Share to Event
              </Text>
              <Pressable
                onPress={() => {
                  setShowAddModal(false);
                  setSelectedImage(null);
                  setCaption('');
                }}
              >
                <X size={24} color={colors.muted} />
              </Pressable>
            </View>

            {selectedImage && (
              <Image
                source={{ uri: selectedImage }}
                style={{ width: '100%', aspectRatio: 1, borderRadius: 16 }}
                contentFit="cover"
              />
            )}

            <TextInput
              className="rounded-xl px-4 py-3 mt-4"
              style={{
                backgroundColor: colors.bg,
                color: colors.text,
                borderWidth: 1,
                borderColor: colors.border,
              }}
              placeholder="Add a caption..."
              placeholderTextColor={colors.muted}
              value={caption}
              onChangeText={setCaption}
              multiline
            />

            <Pressable
              onPress={handlePost}
              className="rounded-xl py-4 items-center mt-4"
              style={{ backgroundColor: colors.accent }}
            >
              <Text className="font-semibold text-white">Post to Timeline</Text>
            </Pressable>
            <SafeAreaView edges={['bottom']} />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
