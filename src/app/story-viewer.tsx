import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { X, Send, ChevronLeft, ChevronRight, MapPin } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';
import { getTimeAgo } from '@/lib/mock-data';

const { width, height } = Dimensions.get('window');
const STORY_DURATION = 5000; // 5 seconds

export default function StoryViewerScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{
    userId?: string;
    circleId?: string;
  }>();

  const stories = useAppStore((s) => s.stories);
  const markStoryViewed = useAppStore((s) => s.markStoryViewed);
  const currentUser = useAppStore((s) => s.currentUser);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const progress = useSharedValue(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasMarkedViewed = useRef<Set<string>>(new Set());

  // Animated progress style - must be called at top level
  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  // Filter stories based on params - memoize to prevent recalculation
  const filteredStories = useMemo(() => {
    return stories.filter((story) => {
      if (params.userId) {
        return story.userId === params.userId;
      }
      if (params.circleId) {
        return story.circleId === params.circleId;
      }
      return true;
    });
  }, [stories, params.userId, params.circleId]);

  const currentStory = filteredStories[currentIndex];

  // Keyboard listeners
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      setIsKeyboardVisible(true);
      setIsPaused(true);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardVisible(false);
      setIsPaused(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Story timer
  const startTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    progress.value = 0;
    progress.value = withTiming(1, { duration: STORY_DURATION });

    timerRef.current = setTimeout(() => {
      setCurrentIndex((prev) => {
        if (prev < filteredStories.length - 1) {
          return prev + 1;
        } else {
          router.back();
          return prev;
        }
      });
    }, STORY_DURATION);
  }, [filteredStories.length, progress, router]);

  const pauseTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  }, []);

  useEffect(() => {
    if (!isPaused && currentStory) {
      startTimer();
      // Mark story as viewed only once
      if (!hasMarkedViewed.current.has(currentStory.id)) {
        hasMarkedViewed.current.add(currentStory.id);
        markStoryViewed(currentStory.id);
      }
    } else {
      pauseTimer();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [currentIndex, isPaused, currentStory?.id, startTimer, pauseTimer, markStoryViewed]);

  const goToNext = useCallback(() => {
    if (currentIndex < filteredStories.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentIndex((prev) => prev + 1);
    } else {
      router.back();
    }
  }, [currentIndex, filteredStories.length, router]);

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const handleClose = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  // Tap gesture for navigation
  const tapGesture = Gesture.Tap().onEnd((event) => {
    if (event.x < width / 3) {
      runOnJS(goToPrev)();
    } else if (event.x > (width * 2) / 3) {
      runOnJS(goToNext)();
    }
  });

  // Long press to pause
  const longPressGesture = Gesture.LongPress()
    .minDuration(150)
    .onStart(() => {
      runOnJS(setIsPaused)(true);
    })
    .onEnd(() => {
      runOnJS(setIsPaused)(false);
    });

  // Pan down to dismiss
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY > 100) {
        runOnJS(handleClose)();
      }
    });

  const composedGesture = Gesture.Race(
    panGesture,
    Gesture.Exclusive(longPressGesture, tapGesture)
  );

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // Would send DM here
    setReplyText('');
    Keyboard.dismiss();
  };

  if (!currentStory) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <Text className="text-white">No stories available</Text>
        <Pressable onPress={handleClose} className="mt-4">
          <Text style={{ color: colors.accent }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <GestureDetector gesture={composedGesture}>
        <View className="flex-1">
          {/* Story Image */}
          <Image
            source={{ uri: currentStory.mediaUrl }}
            style={{ width, height }}
            contentFit="cover"
          />

          {/* Text Overlays */}
          {currentStory.textOverlays?.map((overlay, index) => (
            <View
              key={index}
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
            </View>
          ))}

          {/* Overlay */}
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
            <SafeAreaView className="flex-1">
              {/* Progress bars */}
              <View className="flex-row px-2 pt-2" style={{ gap: 4 }}>
                {filteredStories.map((_story, index: number) => (
                  <View
                    key={index}
                    className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
                  >
                    {index < currentIndex ? (
                      <View className="flex-1 bg-white" />
                    ) : index === currentIndex ? (
                      <Animated.View
                        className="h-full bg-white"
                        style={progressAnimatedStyle}
                      />
                    ) : null}
                  </View>
                ))}
              </View>

              {/* Header */}
              <View className="flex-row items-center px-4 py-3">
                <Image
                  source={{ uri: currentStory.user.avatarUrl }}
                  style={{ width: 40, height: 40, borderRadius: 20 }}
                  contentFit="cover"
                />
                <View className="ml-3 flex-1">
                  <Text className="text-white font-semibold">
                    {currentStory.user.displayName}
                  </Text>
                  <View className="flex-row items-center">
                    <Text className="text-white/70 text-sm">
                      {getTimeAgo(currentStory.createdAt)}
                    </Text>
                    {currentStory.location && (
                      <>
                        <Text className="text-white/70 text-sm mx-1">•</Text>
                        <MapPin size={12} color="rgba(255,255,255,0.7)" />
                        <Text className="text-white/70 text-sm ml-1">
                          {currentStory.location}
                        </Text>
                      </>
                    )}
                  </View>
                </View>
                <Pressable onPress={handleClose} className="p-2">
                  <X size={24} color="#fff" />
                </Pressable>
              </View>

              {/* Navigation hints */}
              <View className="flex-1 flex-row">
                <Pressable className="flex-1" onPress={goToPrev}>
                  {currentIndex > 0 && (
                    <View className="absolute left-4 top-1/2 -mt-4 opacity-50">
                      <ChevronLeft size={32} color="#fff" />
                    </View>
                  )}
                </Pressable>
                <Pressable className="flex-1" onPress={goToNext}>
                  {currentIndex < filteredStories.length - 1 && (
                    <View className="absolute right-4 top-1/2 -mt-4 opacity-50">
                      <ChevronRight size={32} color="#fff" />
                    </View>
                  )}
                </Pressable>
              </View>
            </SafeAreaView>
          </View>
        </View>
      </GestureDetector>

      {/* Reply input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView edges={['bottom']}>
          <View className="flex-row items-center px-4 py-3 bg-black/80">
            <TextInput
              className="flex-1 bg-white/10 rounded-full px-4 py-3 text-white mr-3"
              placeholder={`Reply to ${currentStory.user.displayName.split(' ')[0]}...`}
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={replyText}
              onChangeText={setReplyText}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
            />
            <Pressable
              onPress={handleSendReply}
              disabled={!replyText.trim()}
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: replyText.trim() ? colors.accent : 'rgba(255,255,255,0.1)' }}
            >
              <Send
                size={20}
                color={replyText.trim() ? '#fff' : 'rgba(255,255,255,0.5)'}
              />
            </Pressable>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
