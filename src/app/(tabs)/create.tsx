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
import { useTheme } from '@/lib/theme-context';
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
  const { colors } = useTheme();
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
      setPosts([newPost, ...posts]);
    } else {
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
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        viewedBy: [],
      };
      setStories([newStory, ...stories]);
    }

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

  const canPost = imageUri && (
    (contentType === 'post' && selectedCircleId) ||
    (contentType === 'story' && (
      storyAudience === 'personal' ||
      (storyAudience === 'circle' && selectedCircleId) ||
      (storyAudience === 'crew' && selectedCrewId)
    ))
  );

  const crewsForCircle = crews.filter((c) => c.circleId === selectedCircleId);

  if (!imageUri) {
    return (
      <View className="flex-1" style={{ backgroundColor: colors.bg }}>
        <LinearGradient
          colors={[`${colors.accent}15`, colors.bg]}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
        />
        <SafeAreaView className="flex-1">
          <Animated.View entering={FadeInDown.delay(100).duration(500)} className="px-4 py-4">
            <Text className="text-3xl font-bold" style={{ color: colors.text }}>Create</Text>
            <Text className="mt-1" style={{ color: colors.muted }}>Share a moment with your circles</Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(200).duration(500)}
            className="mx-4 p-1 rounded-2xl flex-row"
            style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
          >
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setContentType('post');
              }}
              className="flex-1 py-3 rounded-xl flex-row items-center justify-center"
              style={contentType === 'post' ? { backgroundColor: colors.accent } : undefined}
            >
              <ImageIcon size={18} color={contentType === 'post' ? '#fff' : colors.muted} />
              <Text className="ml-2 font-semibold" style={{ color: contentType === 'post' ? '#fff' : colors.muted }}>
                Post
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setContentType('story');
              }}
              className="flex-1 py-3 rounded-xl flex-row items-center justify-center"
              style={contentType === 'story' ? { backgroundColor: colors.accent } : undefined}
            >
              <Sparkles size={18} color={contentType === 'story' ? '#fff' : colors.muted} />
              <Text className="ml-2 font-semibold" style={{ color: contentType === 'story' ? '#fff' : colors.muted }}>
                Story
              </Text>
            </Pressable>
          </Animated.View>

          {contentType === 'story' && (
            <Animated.View entering={FadeIn.duration(300)} className="mx-4 mt-4">
              <Text className="text-sm mb-2" style={{ color: colors.muted }}>Who can see your story?</Text>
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
                    className="flex-1 py-3 rounded-xl items-center"
                    style={{
                      backgroundColor: storyAudience === option.id ? `${colors.accent}20` : colors.card,
                      borderWidth: 1,
                      borderColor: storyAudience === option.id ? colors.accent : colors.border,
                    }}
                  >
                    <option.icon size={20} color={storyAudience === option.id ? colors.accent : colors.muted} />
                    <Text className="mt-1 text-xs font-medium" style={{ color: storyAudience === option.id ? colors.accent : colors.muted }}>
                      {option.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Animated.View>
          )}

          <Animated.View entering={FadeInDown.delay(300).duration(500)} className="flex-1 items-center justify-center px-4">
            <View className="flex-row" style={{ gap: 24 }}>
              <Pressable onPress={takePhoto} className="items-center">
                <LinearGradient
                  colors={[colors.accent, '#FF4A6B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: 24, padding: 20 }}
                >
                  <Camera size={36} color="#fff" />
                </LinearGradient>
                <Text className="font-medium mt-3" style={{ color: colors.text }}>Camera</Text>
              </Pressable>

              <Pressable onPress={pickImage} className="items-center">
                <View className="rounded-3xl p-5" style={{ backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border }}>
                  <ImageIcon size={36} color={colors.accent} />
                </View>
                <Text className="font-medium mt-3" style={{ color: colors.text }}>Gallery</Text>
              </Pressable>
            </View>

            <Text className="mt-10 text-center px-8" style={{ color: colors.muted }}>
              {contentType === 'post' ? 'Share a square photo with your circle' : 'Add a photo to your story'}
            </Text>
          </Animated.View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
          <View className="flex-row items-center justify-between px-4 py-3 border-b" style={{ borderColor: colors.border }}>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setImageUri(null);
              }}
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: colors.card }}
            >
              <X size={20} color={colors.text} />
            </Pressable>
            <Text className="text-lg font-semibold" style={{ color: colors.text }}>
              New {contentType === 'story' ? 'Story' : 'Post'}
            </Text>
            <Pressable onPress={handlePost} disabled={!canPost || isPosting}>
              <LinearGradient
                colors={canPost && !isPosting ? [colors.accent, '#FF4A6B'] : [colors.border, colors.border]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 }}
              >
                <Text className="font-semibold" style={{ color: canPost && !isPosting ? '#fff' : colors.muted }}>
                  {isPosting ? 'Sharing...' : 'Share'}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>

          <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Pressable onPress={Keyboard.dismiss}>
              <View className="p-4">
                <View className="relative">
                  <Image
                    source={{ uri: imageUri }}
                    style={{ width: '100%', aspectRatio: contentType === 'story' ? 9 / 16 : 1, borderRadius: 20 }}
                    contentFit="cover"
                  />
                  {contentType === 'story' && (
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.5)']}
                      style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}
                    />
                  )}
                  {contentType === 'story' && textOverlays.map((overlay, index) => (
                    <Pressable
                      key={index}
                      onLongPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        setTextOverlays(prev => prev.filter((_, i) => i !== index));
                      }}
                      style={{ position: 'absolute', top: overlay.position.y, left: overlay.position.x, right: 20 }}
                    >
                      <Text style={{ color: overlay.color, fontSize: overlay.fontSize, fontWeight: 'bold', textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 3 }}>
                        {overlay.text}
                      </Text>
                    </Pressable>
                  ))}
                </View>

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

              {contentType === 'story' && isAddingText && (
                <Animated.View entering={FadeIn.duration(200)} className="px-4 mb-4">
                  <View className="rounded-2xl p-4" style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}>
                    <View className="flex-row items-center justify-between mb-3">
                      <Text className="font-semibold" style={{ color: colors.text }}>Add Text</Text>
                      <View className="flex-row items-center" style={{ gap: 12 }}>
                        <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCurrentText(''); setIsAddingText(false); }}>
                          <Trash2 size={20} color={colors.muted} />
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            if (currentText.trim()) {
                              setTextOverlays(prev => [...prev, { text: currentText.trim(), color: currentTextColor, fontSize: currentFontSize, position: { x: 20, y: 60 + (prev.length * 50) } }]);
                            }
                            setCurrentText('');
                            setIsAddingText(false);
                          }}
                        >
                          <Check size={20} color={colors.accent} />
                        </Pressable>
                      </View>
                    </View>

                    <TextInput
                      className="rounded-xl px-4 py-3 mb-3"
                      placeholder="Type your text..."
                      placeholderTextColor={colors.muted}
                      value={currentText}
                      onChangeText={setCurrentText}
                      multiline
                      autoFocus
                      style={{ backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, color: currentTextColor, fontSize: Math.min(currentFontSize, 24) }}
                    />

                    <Text className="text-xs mb-2" style={{ color: colors.muted }}>Color</Text>
                    <View className="flex-row mb-3" style={{ gap: 8 }}>
                      {TEXT_COLORS.map((color) => (
                        <Pressable
                          key={color}
                          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCurrentTextColor(color); }}
                          style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: color, borderWidth: currentTextColor === color ? 3 : 1, borderColor: currentTextColor === color ? colors.accent : colors.border }}
                        />
                      ))}
                    </View>

                    <Text className="text-xs mb-2" style={{ color: colors.muted }}>Size</Text>
                    <View className="flex-row" style={{ gap: 8 }}>
                      {FONT_SIZES.map((size) => (
                        <Pressable
                          key={size}
                          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCurrentFontSize(size); }}
                          className="px-3 py-2 rounded-lg"
                          style={{ backgroundColor: currentFontSize === size ? `${colors.accent}20` : colors.bg, borderWidth: 1, borderColor: currentFontSize === size ? colors.accent : colors.border }}
                        >
                          <Text style={{ color: currentFontSize === size ? colors.accent : colors.muted, fontSize: 12 }}>{size}px</Text>
                        </Pressable>
                      ))}
                    </View>

                    {textOverlays.length > 0 && <Text className="text-xs mt-3" style={{ color: colors.muted }}>Long press text on image to remove</Text>}
                  </View>
                </Animated.View>
              )}

              {contentType === 'post' && (
                <Animated.View entering={FadeIn.duration(300)} className="px-4 mb-4">
                  <TextInput
                    className="rounded-2xl px-4 py-4"
                    placeholder="Write a caption..."
                    placeholderTextColor={colors.muted}
                    value={caption}
                    onChangeText={setCaption}
                    multiline
                    maxLength={300}
                    style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, color: colors.text, minHeight: 80 }}
                  />
                  <Text className="text-xs text-right mt-1" style={{ color: colors.muted }}>{caption.length}/300</Text>
                </Animated.View>
              )}

              {(contentType === 'post' || (contentType === 'story' && storyAudience !== 'personal')) && (
                <View className="px-4 mb-4">
                  <Text className="text-sm mb-2" style={{ color: colors.muted }}>
                    {contentType === 'story' && storyAudience === 'crew' ? 'Select a Circle first' : 'Share to Circle'}
                  </Text>
                  <Pressable
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowCirclePicker(!showCirclePicker); }}
                    className="flex-row items-center justify-between rounded-2xl px-4 py-4"
                    style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
                  >
                    <View className="flex-row items-center">
                      {selectedCircle ? (
                        <>
                          <Image source={{ uri: selectedCircle.iconUrl }} style={{ width: 32, height: 32, borderRadius: 16 }} contentFit="cover" />
                          <Text className="ml-3" style={{ color: colors.text }}>{selectedCircle.name}</Text>
                        </>
                      ) : (
                        <>
                          <View className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: colors.border }}>
                            <Users size={16} color={colors.muted} />
                          </View>
                          <Text className="ml-3" style={{ color: colors.muted }}>Select a circle</Text>
                        </>
                      )}
                    </View>
                    <ChevronDown size={20} color={colors.muted} style={{ transform: [{ rotate: showCirclePicker ? '180deg' : '0deg' }] }} />
                  </Pressable>

                  {showCirclePicker && (
                    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} className="mt-2 rounded-2xl overflow-hidden" style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}>
                      {circles.map((circle, index) => (
                        <Pressable
                          key={circle.id}
                          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedCircleId(circle.id); setSelectedCrewId(null); setShowCirclePicker(false); }}
                          className="flex-row items-center justify-between px-4 py-3"
                          style={{ borderBottomWidth: index < circles.length - 1 ? 1 : 0, borderColor: colors.border, backgroundColor: selectedCircleId === circle.id ? `${colors.accent}10` : 'transparent' }}
                        >
                          <View className="flex-row items-center">
                            <Image source={{ uri: circle.iconUrl }} style={{ width: 32, height: 32, borderRadius: 16 }} contentFit="cover" />
                            <Text className="ml-3" style={{ color: colors.text }}>{circle.name}</Text>
                          </View>
                          {selectedCircleId === circle.id && <Check size={18} color={colors.accent} />}
                        </Pressable>
                      ))}
                    </Animated.View>
                  )}
                </View>
              )}

              {contentType === 'story' && storyAudience === 'crew' && selectedCircleId && (
                <Animated.View entering={FadeIn.duration(200)} className="px-4 mb-4">
                  <Text className="text-sm mb-2" style={{ color: colors.muted }}>Select a Crew</Text>
                  <Pressable
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowCrewPicker(!showCrewPicker); }}
                    className="flex-row items-center justify-between rounded-2xl px-4 py-4"
                    style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
                  >
                    <View className="flex-row items-center">
                      {selectedCrew ? (
                        <>
                          <Image source={{ uri: selectedCrew.iconUrl }} style={{ width: 32, height: 32, borderRadius: 16 }} contentFit="cover" />
                          <Text className="ml-3" style={{ color: colors.text }}>{selectedCrew.name}</Text>
                        </>
                      ) : (
                        <>
                          <View className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: colors.border }}>
                            <MessageCircle size={16} color={colors.muted} />
                          </View>
                          <Text className="ml-3" style={{ color: colors.muted }}>Select a crew</Text>
                        </>
                      )}
                    </View>
                    <ChevronDown size={20} color={colors.muted} style={{ transform: [{ rotate: showCrewPicker ? '180deg' : '0deg' }] }} />
                  </Pressable>

                  {showCrewPicker && crewsForCircle.length > 0 && (
                    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} className="mt-2 rounded-2xl overflow-hidden" style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}>
                      {crewsForCircle.map((crew, index) => (
                        <Pressable
                          key={crew.id}
                          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedCrewId(crew.id); setShowCrewPicker(false); }}
                          className="flex-row items-center justify-between px-4 py-3"
                          style={{ borderBottomWidth: index < crewsForCircle.length - 1 ? 1 : 0, borderColor: colors.border, backgroundColor: selectedCrewId === crew.id ? `${colors.accent}10` : 'transparent' }}
                        >
                          <View className="flex-row items-center">
                            <Image source={{ uri: crew.iconUrl }} style={{ width: 32, height: 32, borderRadius: 16 }} contentFit="cover" />
                            <Text className="ml-3" style={{ color: colors.text }}>{crew.name}</Text>
                          </View>
                          {selectedCrewId === crew.id && <Check size={18} color={colors.accent} />}
                        </Pressable>
                      ))}
                    </Animated.View>
                  )}
                </Animated.View>
              )}

              {contentType === 'post' && (
                <View className="px-4 mb-4">
                  <Text className="text-sm mb-2" style={{ color: colors.muted }}>Add a vibe (optional)</Text>
                  <Pressable
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowVibePicker(!showVibePicker); }}
                    className="flex-row items-center justify-between rounded-2xl px-4 py-4"
                    style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
                  >
                    <View className="flex-row items-center">
                      {selectedVibe ? (
                        <>
                          <Text className="text-2xl">{selectedVibe.emoji}</Text>
                          <Text className="ml-3" style={{ color: colors.text }}>{selectedVibe.text}</Text>
                        </>
                      ) : (
                        <>
                          <Sparkles size={20} color={colors.muted} />
                          <Text className="ml-3" style={{ color: colors.muted }}>How are you feeling?</Text>
                        </>
                      )}
                    </View>
                    <ChevronDown size={20} color={colors.muted} style={{ transform: [{ rotate: showVibePicker ? '180deg' : '0deg' }] }} />
                  </Pressable>

                  {showVibePicker && (
                    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} className="mt-3 flex-row flex-wrap" style={{ gap: 8 }}>
                      {vibeOptions.map((vibe) => (
                        <Pressable
                          key={vibe.text}
                          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedVibe(selectedVibe?.text === vibe.text ? null : vibe); setShowVibePicker(false); }}
                          className="flex-row items-center px-4 py-2.5 rounded-full"
                          style={{ backgroundColor: selectedVibe?.text === vibe.text ? `${colors.accent}20` : colors.card, borderWidth: 1, borderColor: selectedVibe?.text === vibe.text ? colors.accent : colors.border }}
                        >
                          <Text className="text-lg mr-2">{vibe.emoji}</Text>
                          <Text style={{ color: selectedVibe?.text === vibe.text ? colors.accent : colors.text }}>{vibe.text}</Text>
                        </Pressable>
                      ))}
                    </Animated.View>
                  )}
                </View>
              )}

              <View className="px-4 mb-4">
                <Text className="text-sm mb-2" style={{ color: colors.muted }}>Add location (optional)</Text>
                <Pressable
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowLocationInput(!showLocationInput); }}
                  className="flex-row items-center justify-between rounded-2xl px-4 py-4"
                  style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
                >
                  <View className="flex-row items-center">
                    {location ? (
                      <>
                        <MapPin size={20} color={colors.accent} />
                        <Text className="ml-3" style={{ color: colors.text }}>{location}</Text>
                      </>
                    ) : (
                      <>
                        <MapPin size={20} color={colors.muted} />
                        <Text className="ml-3" style={{ color: colors.muted }}>Where are you?</Text>
                      </>
                    )}
                  </View>
                  <ChevronDown size={20} color={colors.muted} style={{ transform: [{ rotate: showLocationInput ? '180deg' : '0deg' }] }} />
                </Pressable>

                {showLocationInput && (
                  <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} className="mt-3">
                    <TextInput
                      className="rounded-xl px-4 py-3"
                      placeholder="Enter location (e.g., New York, NY)"
                      placeholderTextColor={colors.muted}
                      value={location}
                      onChangeText={setLocation}
                      autoFocus
                      onSubmitEditing={() => setShowLocationInput(false)}
                      returnKeyType="done"
                      style={{ backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, color: colors.text }}
                    />
                    <View className="flex-row flex-wrap mt-2" style={{ gap: 8 }}>
                      {['San Francisco', 'New York', 'Los Angeles', 'Miami', 'Chicago'].map((city) => (
                        <Pressable
                          key={city}
                          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setLocation(city); setShowLocationInput(false); }}
                          className="px-3 py-2 rounded-full"
                          style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
                        >
                          <Text className="text-sm" style={{ color: colors.muted }}>{city}</Text>
                        </Pressable>
                      ))}
                    </View>
                    {location && (
                      <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setLocation(''); }} className="mt-2 py-2 items-center">
                        <Text className="text-sm" style={{ color: colors.muted }}>Clear location</Text>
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
