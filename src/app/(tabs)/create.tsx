import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeOut, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  Camera,
  ImageIcon,
  X,
  Check,
  ChevronDown,
  Users,
  MessageCircle,
  User as UserIcon,
  Sparkles,
  Type,
  Trash2,
  MapPin,
} from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { vibeOptions } from '@/lib/mock-data';
import type { Post, Story, StoryTextOverlay } from '@/lib/store';

const { width } = Dimensions.get('window');

type ContentType = 'post' | 'story';
type StoryAudience = 'personal' | 'circle' | 'crew';
type TextOverlay = {
  text: string;
  color: string;
  fontSize: number;
  position: { x: number; y: number };
};

const TEXT_COLORS = ['#FFFFFF', '#000000', '#FF7B4A', '#FF4A6B', '#4ADE80', '#00D4FF', '#FBBF24', '#A855F7'];
const FONT_SIZES = [16, 24, 32, 48];

export default function CreateScreen() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const circles = useAppStore((s) => s.circles);
  const crews = useAppStore((s) => s.crews);
  const posts = useAppStore((s) => s.posts);
  const stories = useAppStore((s) => s.stories);
  const setPosts = useAppStore((s) => s.setPosts);
  const setStories = useAppStore((s) => s.setStories);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [contentType, setContentType] = useState<ContentType>('post');
  const [storyAudience, setStoryAudience] = useState<StoryAudience>('personal');
  const [selectedCircleId, setSelectedCircleId] = useState<string | null>(null);
  const [selectedCrewId, setSelectedCrewId] = useState<string | null>(null);
  const [selectedVibe, setSelectedVibe] = useState<{
    emoji: string;
    text: string;
  } | null>(null);
  const [showCirclePicker, setShowCirclePicker] = useState(false);
  const [showCrewPicker, setShowCrewPicker] = useState(false);
  const [showVibePicker, setShowVibePicker] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  // Text overlay state for stories
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
  const [isAddingText, setIsAddingText] = useState(false);
  const [currentText, setCurrentText] = useState('');
  const [currentTextColor, setCurrentTextColor] = useState('#FFFFFF');
  const [currentFontSize, setCurrentFontSize] = useState(32);

  // Location state
  const [location, setLocation] = useState('');
  const [showLocationInput, setShowLocationInput] = useState(false);

  const pickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: contentType === 'story' ? [9, 16] : [1, 1],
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
      aspect: contentType === 'story' ? [9, 16] : [1, 1],
      quality: 0.9,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePost = async () => {
    if (!imageUri || !currentUser) return;
    if (contentType === 'post' && !selectedCircleId) return;
    if (contentType === 'story' && storyAudience === 'circle' && !selectedCircleId) return;
    if (contentType === 'story' && storyAudience === 'crew' && !selectedCrewId) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsPosting(true);

    const selectedCircle = circles.find((c) => c.id === selectedCircleId);
    const selectedCrew = crews.find((c) => c.id === selectedCrewId);

    if (contentType === 'post') {
      // Create new post
      const newPost: Post = {
        id: `post-${Date.now()}`,
        userId: currentUser.id,
        user: currentUser,
        circleId: selectedCircleId!,
        circle: selectedCircle!,
        imageUrl: imageUri,
        caption: caption.trim(),
        vibeTag: selectedVibe ? { ...selectedVibe, updatedAt: new Date() } : undefined,
        location: location.trim() || undefined,
        reactions: [],
        comments: [],
        createdAt: new Date(),
      };

      // Add to posts at the beginning
      setPosts([newPost, ...posts]);
    } else {
      // Create new story
      const storyOverlays: StoryTextOverlay[] = textOverlays.map(o => ({
        text: o.text,
        color: o.color,
        fontSize: o.fontSize,
        position: o.position,
      }));

      const newStory: Story = {
        id: `story-${Date.now()}`,
        userId: currentUser.id,
        user: currentUser,
        circleId: storyAudience === 'circle' ? selectedCircleId ?? undefined : undefined,
        crewId: storyAudience === 'crew' ? selectedCrewId ?? undefined : undefined,
        mediaUrl: imageUri,
        mediaType: 'image',
        textOverlays: storyOverlays.length > 0 ? storyOverlays : undefined,
        location: location.trim() || undefined,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        viewedBy: [],
      };

      // Add to stories
      setStories([newStory, ...stories]);
    }

    // Reset and go back
    setTimeout(() => {
      setIsPosting(false);
      setImageUri(null);
      setCaption('');
      setSelectedCircleId(null);
      setSelectedCrewId(null);
      setSelectedVibe(null);
      setTextOverlays([]);
      setCurrentText('');
      setIsAddingText(false);
      setLocation('');
      setShowLocationInput(false);
      router.push('/(tabs)');
    }, 500);
  };

  const selectedCircle = circles.find((c) => c.id === selectedCircleId);
  const selectedCrew = crews.find((c) => c.id === selectedCrewId);

  // Determine if we can post
  const canPost = imageUri && (
    (contentType === 'post' && selectedCircleId) ||
    (contentType === 'story' && (
      storyAudience === 'personal' ||
      (storyAudience === 'circle' && selectedCircleId) ||
      (storyAudience === 'crew' && selectedCrewId)
    ))
  );

  // Get crews for selected circle (for crew stories)
  const crewsForCircle = crews.filter((c) => c.circleId === selectedCircleId);

  if (!imageUri) {
    return (
      <View className="flex-1 bg-tribes-bg">
        <LinearGradient
          colors={['#FF7B4A15', '#0C0A09']}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
        />
        <SafeAreaView className="flex-1">
          {/* Header */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(500)}
            className="px-4 py-4"
          >
            <Text className="text-3xl font-bold text-white">Create</Text>
            <Text className="text-tribes-muted mt-1">Share a moment with your circles</Text>
          </Animated.View>

          {/* Content Type Toggle */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(500)}
            className="mx-4 p-1 bg-tribes-card border border-tribes-border rounded-2xl flex-row"
          >
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setContentType('post');
              }}
              className={`flex-1 py-3 rounded-xl flex-row items-center justify-center ${
                contentType === 'post' ? 'bg-tribes-accent' : ''
              }`}
            >
              <ImageIcon size={18} color={contentType === 'post' ? '#fff' : '#78716C'} />
              <Text
                className={`ml-2 font-semibold ${
                  contentType === 'post' ? 'text-white' : 'text-tribes-muted'
                }`}
              >
                Post
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setContentType('story');
              }}
              className={`flex-1 py-3 rounded-xl flex-row items-center justify-center ${
                contentType === 'story' ? 'bg-tribes-accent' : ''
              }`}
            >
              <Sparkles size={18} color={contentType === 'story' ? '#fff' : '#78716C'} />
              <Text
                className={`ml-2 font-semibold ${
                  contentType === 'story' ? 'text-white' : 'text-tribes-muted'
                }`}
              >
                Story
              </Text>
            </Pressable>
          </Animated.View>

          {/* Story Audience Selector (only for stories) */}
          {contentType === 'story' && (
            <Animated.View
              entering={FadeIn.duration(300)}
              className="mx-4 mt-4"
            >
              <Text className="text-tribes-muted text-sm mb-2">Who can see your story?</Text>
              <View className="flex-row" style={{ gap: 8 }}>
                {[
                  { id: 'personal' as const, label: 'Just Me', icon: UserIcon },
                  { id: 'circle' as const, label: 'Circle', icon: Users },
                  { id: 'crew' as const, label: 'Crew', icon: MessageCircle },
                ].map((option) => (
                  <Pressable
                    key={option.id}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setStoryAudience(option.id);
                      if (option.id === 'personal') {
                        setSelectedCircleId(null);
                        setSelectedCrewId(null);
                      }
                    }}
                    className={`flex-1 py-3 rounded-xl items-center border ${
                      storyAudience === option.id
                        ? 'bg-tribes-accent/20 border-tribes-accent'
                        : 'bg-tribes-card border-tribes-border'
                    }`}
                  >
                    <option.icon
                      size={20}
                      color={storyAudience === option.id ? '#FF7B4A' : '#78716C'}
                    />
                    <Text
                      className={`mt-1 text-xs font-medium ${
                        storyAudience === option.id ? 'text-tribes-accent' : 'text-tribes-muted'
                      }`}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Animated.View>
          )}

          {/* Media Picker */}
          <Animated.View
            entering={FadeInDown.delay(300).duration(500)}
            className="flex-1 items-center justify-center px-4"
          >
            <View className="flex-row" style={{ gap: 24 }}>
              <Pressable onPress={takePhoto} className="items-center">
                <LinearGradient
                  colors={['#FF7B4A', '#FF4A6B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: 24, padding: 20 }}
                >
                  <Camera size={36} color="#fff" />
                </LinearGradient>
                <Text className="text-white font-medium mt-3">Camera</Text>
              </Pressable>

              <Pressable onPress={pickImage} className="items-center">
                <View className="bg-tribes-card border-2 border-tribes-border rounded-3xl p-5">
                  <ImageIcon size={36} color="#FF7B4A" />
                </View>
                <Text className="text-white font-medium mt-3">Gallery</Text>
              </Pressable>
            </View>

            <Text className="text-tribes-muted mt-10 text-center px-8">
              {contentType === 'post'
                ? 'Share a square photo with your circle'
                : 'Add a photo to your story'}
            </Text>
          </Animated.View>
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
              className="w-10 h-10 rounded-full bg-tribes-card items-center justify-center"
            >
              <X size={20} color="#fff" />
            </Pressable>
            <Text className="text-lg font-semibold text-white">
              New {contentType === 'story' ? 'Story' : 'Post'}
            </Text>
            <Pressable
              onPress={handlePost}
              disabled={!canPost || isPosting}
            >
              <LinearGradient
                colors={canPost && !isPosting ? ['#FF7B4A', '#FF4A6B'] : ['#292524', '#292524']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 }}
              >
                <Text
                  className={`font-semibold ${
                    canPost && !isPosting ? 'text-white' : 'text-tribes-muted'
                  }`}
                >
                  {isPosting ? 'Sharing...' : 'Share'}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>

          <ScrollView
            className="flex-1"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Pressable onPress={Keyboard.dismiss}>
              {/* Preview Image */}
              <View className="p-4">
                <View className="relative">
                  <Image
                    source={{ uri: imageUri }}
                    style={{
                      width: '100%',
                      aspectRatio: contentType === 'story' ? 9 / 16 : 1,
                      borderRadius: 20,
                    }}
                    contentFit="cover"
                  />
                  {/* Gradient overlay for story */}
                  {contentType === 'story' && (
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.5)']}
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 100,
                        borderBottomLeftRadius: 20,
                        borderBottomRightRadius: 20,
                      }}
                    />
                  )}
                  {/* Text overlays rendered on image */}
                  {contentType === 'story' && textOverlays.map((overlay, index) => (
                    <Pressable
                      key={index}
                      onLongPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        setTextOverlays(prev => prev.filter((_, i) => i !== index));
                      }}
                      style={{
                        position: 'absolute',
                        top: overlay.position.y,
                        left: overlay.position.x,
                        right: 20,
                      }}
                    >
                      <Text
                        style={{
                          color: overlay.color,
                          fontSize: overlay.fontSize,
                          fontWeight: 'bold',
                          textShadowColor: 'rgba(0,0,0,0.75)',
                          textShadowOffset: { width: 1, height: 1 },
                          textShadowRadius: 3,
                        }}
                      >
                        {overlay.text}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* Add text button for stories */}
                {contentType === 'story' && !isAddingText && (
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setIsAddingText(true);
                    }}
                    className="absolute top-6 right-6 bg-black/50 rounded-full p-3"
                  >
                    <Type size={20} color="#fff" />
                  </Pressable>
                )}
              </View>

              {/* Text editor for stories */}
              {contentType === 'story' && isAddingText && (
                <Animated.View
                  entering={FadeIn.duration(200)}
                  className="px-4 mb-4"
                >
                  <View className="bg-tribes-card border border-tribes-border rounded-2xl p-4">
                    <View className="flex-row items-center justify-between mb-3">
                      <Text className="text-white font-semibold">Add Text</Text>
                      <View className="flex-row items-center" style={{ gap: 12 }}>
                        <Pressable
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setCurrentText('');
                            setIsAddingText(false);
                          }}
                        >
                          <Trash2 size={20} color="#78716C" />
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            if (currentText.trim()) {
                              setTextOverlays(prev => [...prev, {
                                text: currentText.trim(),
                                color: currentTextColor,
                                fontSize: currentFontSize,
                                position: { x: 20, y: 60 + (prev.length * 50) },
                              }]);
                            }
                            setCurrentText('');
                            setIsAddingText(false);
                          }}
                        >
                          <Check size={20} color="#FF7B4A" />
                        </Pressable>
                      </View>
                    </View>

                    <TextInput
                      className="bg-tribes-bg border border-tribes-border rounded-xl px-4 py-3 text-white mb-3"
                      placeholder="Type your text..."
                      placeholderTextColor="#78716C"
                      value={currentText}
                      onChangeText={setCurrentText}
                      multiline
                      autoFocus
                      style={{ color: currentTextColor, fontSize: Math.min(currentFontSize, 24) }}
                    />

                    {/* Color picker */}
                    <Text className="text-tribes-muted text-xs mb-2">Color</Text>
                    <View className="flex-row mb-3" style={{ gap: 8 }}>
                      {TEXT_COLORS.map((color) => (
                        <Pressable
                          key={color}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setCurrentTextColor(color);
                          }}
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: color,
                            borderWidth: currentTextColor === color ? 3 : 1,
                            borderColor: currentTextColor === color ? '#FF7B4A' : '#44403C',
                          }}
                        />
                      ))}
                    </View>

                    {/* Font size picker */}
                    <Text className="text-tribes-muted text-xs mb-2">Size</Text>
                    <View className="flex-row" style={{ gap: 8 }}>
                      {FONT_SIZES.map((size) => (
                        <Pressable
                          key={size}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setCurrentFontSize(size);
                          }}
                          className={`px-3 py-2 rounded-lg ${
                            currentFontSize === size
                              ? 'bg-tribes-accent/20 border-tribes-accent'
                              : 'bg-tribes-bg border-tribes-border'
                          }`}
                          style={{ borderWidth: 1 }}
                        >
                          <Text
                            className={currentFontSize === size ? 'text-tribes-accent' : 'text-tribes-muted'}
                            style={{ fontSize: 12 }}
                          >
                            {size}px
                          </Text>
                        </Pressable>
                      ))}
                    </View>

                    {textOverlays.length > 0 && (
                      <Text className="text-tribes-muted text-xs mt-3">
                        Long press text on image to remove
                      </Text>
                    )}
                  </View>
                </Animated.View>
              )}

              {/* Caption (only for posts) */}
              {contentType === 'post' && (
                <Animated.View entering={FadeIn.duration(300)} className="px-4 mb-4">
                  <TextInput
                    className="bg-tribes-card border border-tribes-border rounded-2xl px-4 py-4 text-white"
                    placeholder="Write a caption..."
                    placeholderTextColor="#78716C"
                    value={caption}
                    onChangeText={setCaption}
                    multiline
                    maxLength={300}
                    style={{ minHeight: 80 }}
                  />
                  <Text className="text-tribes-muted text-xs text-right mt-1">
                    {caption.length}/300
                  </Text>
                </Animated.View>
              )}

              {/* Circle Selector */}
              {(contentType === 'post' || (contentType === 'story' && storyAudience !== 'personal')) && (
                <View className="px-4 mb-4">
                  <Text className="text-tribes-muted text-sm mb-2">
                    {contentType === 'story' && storyAudience === 'crew' ? 'Select a Circle first' : 'Share to Circle'}
                  </Text>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setShowCirclePicker(!showCirclePicker);
                    }}
                    className="flex-row items-center justify-between bg-tribes-card border border-tribes-border rounded-2xl px-4 py-4"
                  >
                    <View className="flex-row items-center">
                      {selectedCircle ? (
                        <>
                          <Image
                            source={{ uri: selectedCircle.iconUrl }}
                            style={{ width: 32, height: 32, borderRadius: 16 }}
                            contentFit="cover"
                          />
                          <Text className="text-white ml-3">{selectedCircle.name}</Text>
                        </>
                      ) : (
                        <>
                          <View className="w-8 h-8 rounded-full bg-tribes-border items-center justify-center">
                            <Users size={16} color="#78716C" />
                          </View>
                          <Text className="text-tribes-muted ml-3">Select a circle</Text>
                        </>
                      )}
                    </View>
                    <ChevronDown
                      size={20}
                      color="#78716C"
                      style={{
                        transform: [{ rotate: showCirclePicker ? '180deg' : '0deg' }],
                      }}
                    />
                  </Pressable>

                  {showCirclePicker && (
                    <Animated.View
                      entering={FadeIn.duration(200)}
                      exiting={FadeOut.duration(200)}
                      className="mt-2 bg-tribes-card border border-tribes-border rounded-2xl overflow-hidden"
                    >
                      {circles.map((circle, index) => (
                        <Pressable
                          key={circle.id}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setSelectedCircleId(circle.id);
                            setSelectedCrewId(null); // Reset crew when circle changes
                            setShowCirclePicker(false);
                          }}
                          className={`flex-row items-center justify-between px-4 py-3 ${
                            index < circles.length - 1 ? 'border-b border-tribes-border' : ''
                          } ${selectedCircleId === circle.id ? 'bg-tribes-accent/10' : ''}`}
                        >
                          <View className="flex-row items-center">
                            <Image
                              source={{ uri: circle.iconUrl }}
                              style={{ width: 32, height: 32, borderRadius: 16 }}
                              contentFit="cover"
                            />
                            <Text className="text-white ml-3">{circle.name}</Text>
                          </View>
                          {selectedCircleId === circle.id && (
                            <Check size={18} color="#FF7B4A" />
                          )}
                        </Pressable>
                      ))}
                    </Animated.View>
                  )}
                </View>
              )}

              {/* Crew Selector (only for crew stories) */}
              {contentType === 'story' && storyAudience === 'crew' && selectedCircleId && (
                <Animated.View entering={FadeIn.duration(200)} className="px-4 mb-4">
                  <Text className="text-tribes-muted text-sm mb-2">Select a Crew</Text>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setShowCrewPicker(!showCrewPicker);
                    }}
                    className="flex-row items-center justify-between bg-tribes-card border border-tribes-border rounded-2xl px-4 py-4"
                  >
                    <View className="flex-row items-center">
                      {selectedCrew ? (
                        <>
                          <Image
                            source={{ uri: selectedCrew.iconUrl }}
                            style={{ width: 32, height: 32, borderRadius: 16 }}
                            contentFit="cover"
                          />
                          <Text className="text-white ml-3">{selectedCrew.name}</Text>
                        </>
                      ) : (
                        <>
                          <View className="w-8 h-8 rounded-full bg-tribes-border items-center justify-center">
                            <MessageCircle size={16} color="#78716C" />
                          </View>
                          <Text className="text-tribes-muted ml-3">Select a crew</Text>
                        </>
                      )}
                    </View>
                    <ChevronDown
                      size={20}
                      color="#78716C"
                      style={{
                        transform: [{ rotate: showCrewPicker ? '180deg' : '0deg' }],
                      }}
                    />
                  </Pressable>

                  {showCrewPicker && crewsForCircle.length > 0 && (
                    <Animated.View
                      entering={FadeIn.duration(200)}
                      exiting={FadeOut.duration(200)}
                      className="mt-2 bg-tribes-card border border-tribes-border rounded-2xl overflow-hidden"
                    >
                      {crewsForCircle.map((crew, index) => (
                        <Pressable
                          key={crew.id}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setSelectedCrewId(crew.id);
                            setShowCrewPicker(false);
                          }}
                          className={`flex-row items-center justify-between px-4 py-3 ${
                            index < crewsForCircle.length - 1 ? 'border-b border-tribes-border' : ''
                          } ${selectedCrewId === crew.id ? 'bg-tribes-accent/10' : ''}`}
                        >
                          <View className="flex-row items-center">
                            <Image
                              source={{ uri: crew.iconUrl }}
                              style={{ width: 32, height: 32, borderRadius: 16 }}
                              contentFit="cover"
                            />
                            <Text className="text-white ml-3">{crew.name}</Text>
                          </View>
                          {selectedCrewId === crew.id && (
                            <Check size={18} color="#FF7B4A" />
                          )}
                        </Pressable>
                      ))}
                    </Animated.View>
                  )}
                </Animated.View>
              )}

              {/* Vibe Tag (only for posts) */}
              {contentType === 'post' && (
                <View className="px-4 mb-4">
                  <Text className="text-tribes-muted text-sm mb-2">Add a vibe (optional)</Text>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setShowVibePicker(!showVibePicker);
                    }}
                    className="flex-row items-center justify-between bg-tribes-card border border-tribes-border rounded-2xl px-4 py-4"
                  >
                    <View className="flex-row items-center">
                      {selectedVibe ? (
                        <>
                          <Text className="text-2xl">{selectedVibe.emoji}</Text>
                          <Text className="text-white ml-3">{selectedVibe.text}</Text>
                        </>
                      ) : (
                        <>
                          <Sparkles size={20} color="#78716C" />
                          <Text className="text-tribes-muted ml-3">How are you feeling?</Text>
                        </>
                      )}
                    </View>
                    <ChevronDown
                      size={20}
                      color="#78716C"
                      style={{
                        transform: [{ rotate: showVibePicker ? '180deg' : '0deg' }],
                      }}
                    />
                  </Pressable>

                  {showVibePicker && (
                    <Animated.View
                      entering={FadeIn.duration(200)}
                      exiting={FadeOut.duration(200)}
                      className="mt-3 flex-row flex-wrap"
                      style={{ gap: 8 }}
                    >
                      {vibeOptions.map((vibe) => (
                        <Pressable
                          key={vibe.text}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setSelectedVibe(selectedVibe?.text === vibe.text ? null : vibe);
                            setShowVibePicker(false);
                          }}
                          className={`flex-row items-center px-4 py-2.5 rounded-full border ${
                            selectedVibe?.text === vibe.text
                              ? 'bg-tribes-accent/20 border-tribes-accent'
                              : 'bg-tribes-card border-tribes-border'
                          }`}
                        >
                          <Text className="text-lg mr-2">{vibe.emoji}</Text>
                          <Text
                            className={
                              selectedVibe?.text === vibe.text ? 'text-tribes-accent' : 'text-white'
                            }
                          >
                            {vibe.text}
                          </Text>
                        </Pressable>
                      ))}
                    </Animated.View>
                  )}
                </View>
              )}

              {/* Location (for both posts and stories) */}
              <View className="px-4 mb-4">
                <Text className="text-tribes-muted text-sm mb-2">Add location (optional)</Text>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowLocationInput(!showLocationInput);
                  }}
                  className="flex-row items-center justify-between bg-tribes-card border border-tribes-border rounded-2xl px-4 py-4"
                >
                  <View className="flex-row items-center">
                    {location ? (
                      <>
                        <MapPin size={20} color="#FF7B4A" />
                        <Text className="text-white ml-3">{location}</Text>
                      </>
                    ) : (
                      <>
                        <MapPin size={20} color="#78716C" />
                        <Text className="text-tribes-muted ml-3">Where are you?</Text>
                      </>
                    )}
                  </View>
                  <ChevronDown
                    size={20}
                    color="#78716C"
                    style={{
                      transform: [{ rotate: showLocationInput ? '180deg' : '0deg' }],
                    }}
                  />
                </Pressable>

                {showLocationInput && (
                  <Animated.View
                    entering={FadeIn.duration(200)}
                    exiting={FadeOut.duration(200)}
                    className="mt-3"
                  >
                    <TextInput
                      className="bg-tribes-bg border border-tribes-border rounded-xl px-4 py-3 text-white"
                      placeholder="Enter location (e.g., New York, NY)"
                      placeholderTextColor="#78716C"
                      value={location}
                      onChangeText={setLocation}
                      autoFocus
                      onSubmitEditing={() => setShowLocationInput(false)}
                      returnKeyType="done"
                    />
                    <View className="flex-row flex-wrap mt-2" style={{ gap: 8 }}>
                      {['San Francisco', 'New York', 'Los Angeles', 'Miami', 'Chicago'].map((city) => (
                        <Pressable
                          key={city}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setLocation(city);
                            setShowLocationInput(false);
                          }}
                          className="px-3 py-2 rounded-full bg-tribes-card border border-tribes-border"
                        >
                          <Text className="text-tribes-muted text-sm">{city}</Text>
                        </Pressable>
                      ))}
                    </View>
                    {location && (
                      <Pressable
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          setLocation('');
                        }}
                        className="mt-2 py-2 items-center"
                      >
                        <Text className="text-tribes-muted text-sm">Clear location</Text>
                      </Pressable>
                    )}
                  </Animated.View>
                )}
              </View>

              <View className="h-8" />
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
