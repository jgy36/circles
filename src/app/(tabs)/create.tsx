import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  Camera,
  ImageIcon,
  MapPin,
  X,
  Check,
  ChevronDown,
} from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { vibeOptions } from '@/lib/mock-data';

type PostType = 'post' | 'story';

export default function CreateScreen() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const circles = useAppStore((s) => s.circles);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [postType, setPostType] = useState<PostType>('post');
  const [selectedCircleId, setSelectedCircleId] = useState<string | null>(null);
  const [selectedVibe, setSelectedVibe] = useState<{
    emoji: string;
    text: string;
  } | null>(null);
  const [showCirclePicker, setShowCirclePicker] = useState(false);
  const [showVibePicker, setShowVibePicker] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const pickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePost = async () => {
    if (!imageUri || !selectedCircleId) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsPosting(true);

    // Simulate posting
    setTimeout(() => {
      setIsPosting(false);
      router.back();
    }, 1000);
  };

  const selectedCircle = circles.find((c) => c.id === selectedCircleId);
  const canPost = imageUri && selectedCircleId;

  if (!imageUri) {
    return (
      <View className="flex-1 bg-tribes-bg">
        <SafeAreaView className="flex-1">
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-tribes-border">
            <Text className="text-2xl font-bold text-white">Create</Text>
          </View>

          {/* Post Type Selector */}
          <View className="flex-row px-4 py-4">
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setPostType('post');
              }}
              className={`flex-1 py-3 rounded-xl mr-2 ${
                postType === 'post'
                  ? 'bg-tribes-accent'
                  : 'bg-tribes-card border border-tribes-border'
              }`}
            >
              <Text
                className={`text-center font-semibold ${
                  postType === 'post' ? 'text-white' : 'text-tribes-muted'
                }`}
              >
                Post
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setPostType('story');
              }}
              className={`flex-1 py-3 rounded-xl ml-2 ${
                postType === 'story'
                  ? 'bg-tribes-accent'
                  : 'bg-tribes-card border border-tribes-border'
              }`}
            >
              <Text
                className={`text-center font-semibold ${
                  postType === 'story' ? 'text-white' : 'text-tribes-muted'
                }`}
              >
                Story
              </Text>
            </Pressable>
          </View>

          {/* Media Picker */}
          <View className="flex-1 px-4 items-center justify-center">
            <View className="flex-row">
              <Pressable
                onPress={takePhoto}
                className="items-center mr-8"
              >
                <View className="w-20 h-20 rounded-2xl bg-tribes-accent items-center justify-center mb-3">
                  <Camera size={32} color="#fff" />
                </View>
                <Text className="text-white font-medium">Camera</Text>
              </Pressable>

              <Pressable onPress={pickImage} className="items-center">
                <View className="w-20 h-20 rounded-2xl bg-tribes-card border border-tribes-border items-center justify-center mb-3">
                  <ImageIcon size={32} color="#FF7B4A" />
                </View>
                <Text className="text-white font-medium">Gallery</Text>
              </Pressable>
            </View>

            <Text className="text-tribes-muted mt-8 text-center">
              Choose a photo or take a new one{'\n'}to share with your circle
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-tribes-border">
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setImageUri(null);
              }}
            >
              <X size={24} color="#fff" />
            </Pressable>
            <Text className="text-lg font-semibold text-white">
              New {postType === 'story' ? 'Story' : 'Post'}
            </Text>
            <Pressable
              onPress={handlePost}
              disabled={!canPost || isPosting}
              className={`px-4 py-2 rounded-full ${
                canPost && !isPosting ? 'bg-tribes-accent' : 'bg-tribes-card'
              }`}
            >
              <Text
                className={`font-semibold ${
                  canPost && !isPosting ? 'text-white' : 'text-tribes-muted'
                }`}
              >
                {isPosting ? 'Posting...' : 'Share'}
              </Text>
            </Pressable>
          </View>

          <ScrollView
            className="flex-1"
            keyboardShouldPersistTaps="handled"
          >
            <Pressable onPress={Keyboard.dismiss}>
              {/* Preview Image */}
              <View className="p-4">
                <Image
                  source={{ uri: imageUri }}
                  style={{
                    width: '100%',
                    aspectRatio: 1,
                    borderRadius: 16,
                  }}
                  contentFit="cover"
                />
              </View>

              {/* Caption (only for posts) */}
              {postType === 'post' && (
                <View className="px-4 mb-4">
                  <TextInput
                    className="bg-tribes-card border border-tribes-border rounded-xl px-4 py-3 text-white"
                    placeholder="Write a caption..."
                    placeholderTextColor="#78716C"
                    value={caption}
                    onChangeText={setCaption}
                    multiline
                    maxLength={300}
                  />
                </View>
              )}

              {/* Circle Selector */}
              <View className="px-4 mb-4">
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowCirclePicker(!showCirclePicker);
                  }}
                  className="flex-row items-center justify-between bg-tribes-card border border-tribes-border rounded-xl px-4 py-3"
                >
                  <Text className="text-white">
                    {selectedCircle
                      ? `Share to ${selectedCircle.name}`
                      : 'Select a circle'}
                  </Text>
                  <ChevronDown
                    size={20}
                    color="#78716C"
                    style={{
                      transform: [
                        { rotate: showCirclePicker ? '180deg' : '0deg' },
                      ],
                    }}
                  />
                </Pressable>

                {showCirclePicker && (
                  <Animated.View
                    entering={FadeIn.duration(200)}
                    exiting={FadeOut.duration(200)}
                    className="mt-2 bg-tribes-card border border-tribes-border rounded-xl overflow-hidden"
                  >
                    {circles.map((circle) => (
                      <Pressable
                        key={circle.id}
                        onPress={() => {
                          Haptics.impactAsync(
                            Haptics.ImpactFeedbackStyle.Light
                          );
                          setSelectedCircleId(circle.id);
                          setShowCirclePicker(false);
                        }}
                        className={`flex-row items-center justify-between px-4 py-3 border-b border-tribes-border ${
                          selectedCircleId === circle.id
                            ? 'bg-tribes-accent/10'
                            : ''
                        }`}
                      >
                        <Text className="text-white">{circle.name}</Text>
                        {selectedCircleId === circle.id && (
                          <Check size={18} color="#FF7B4A" />
                        )}
                      </Pressable>
                    ))}
                  </Animated.View>
                )}
              </View>

              {/* Vibe Tag (only for posts) */}
              {postType === 'post' && (
                <View className="px-4 mb-4">
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setShowVibePicker(!showVibePicker);
                    }}
                    className="flex-row items-center justify-between bg-tribes-card border border-tribes-border rounded-xl px-4 py-3"
                  >
                    <Text className="text-white">
                      {selectedVibe
                        ? `${selectedVibe.emoji} ${selectedVibe.text}`
                        : 'Add vibe tag (optional)'}
                    </Text>
                    <ChevronDown
                      size={20}
                      color="#78716C"
                      style={{
                        transform: [
                          { rotate: showVibePicker ? '180deg' : '0deg' },
                        ],
                      }}
                    />
                  </Pressable>

                  {showVibePicker && (
                    <Animated.View
                      entering={FadeIn.duration(200)}
                      exiting={FadeOut.duration(200)}
                      className="mt-2 flex-row flex-wrap"
                      style={{ gap: 8 }}
                    >
                      {vibeOptions.map((vibe) => (
                        <Pressable
                          key={vibe.text}
                          onPress={() => {
                            Haptics.impactAsync(
                              Haptics.ImpactFeedbackStyle.Light
                            );
                            setSelectedVibe(
                              selectedVibe?.text === vibe.text ? null : vibe
                            );
                            setShowVibePicker(false);
                          }}
                          className={`flex-row items-center px-3 py-2 rounded-full border ${
                            selectedVibe?.text === vibe.text
                              ? 'bg-tribes-accent/20 border-tribes-accent'
                              : 'bg-tribes-card border-tribes-border'
                          }`}
                        >
                          <Text className="mr-1">{vibe.emoji}</Text>
                          <Text className="text-white">{vibe.text}</Text>
                        </Pressable>
                      ))}
                    </Animated.View>
                  )}
                </View>
              )}
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
