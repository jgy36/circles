import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  Play,
  Share2,
  Download,
  Sparkles,
  Crown,
  Camera,
  Heart,
  Zap,
} from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore } from '@/lib/store';
import { usePremiumFeature } from '@/components/PaywallModal';

const { width } = Dimensions.get('window');

export default function EventRecapScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();

  const events = useAppStore((s) => s.events);
  const { isPremium, PaywallComponent, checkPremium } = usePremiumFeature();

  const event = useMemo(() => events.find((e) => e.id === eventId), [events, eventId]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [recapReady, setRecapReady] = useState(false);

  // Calculate stats
  const stats = useMemo(() => {
    if (!event) return null;

    const photoCount = event.posts.filter((p) => p.mediaType === 'image').length;
    const videoCount = event.posts.filter((p) => p.mediaType === 'video').length;
    const totalReactions = event.posts.reduce((sum, p) => sum + p.reactions.length, 0);

    // Find most active poster
    const posterCounts: Record<string, number> = {};
    event.posts.forEach((p) => {
      posterCounts[p.userId] = (posterCounts[p.userId] || 0) + 1;
    });
    const mostActiveId = Object.entries(posterCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    const mostActive = event.participants.find((p) => p.id === mostActiveId);

    // Find first poster
    const sortedPosts = [...event.posts].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const firstPoster = sortedPosts[0]?.user;

    // Top reacted photos
    const topPhotos = [...event.posts]
      .filter((p) => p.mediaType === 'image')
      .sort((a, b) => b.reactions.length - a.reactions.length)
      .slice(0, 6);

    return {
      photoCount,
      videoCount,
      totalReactions,
      mostActive,
      firstPoster,
      topPhotos,
      duration: event.endedAt
        ? Math.round(
            (new Date(event.endedAt).getTime() - new Date(event.createdAt).getTime()) / 1000 / 60
          )
        : 0,
    };
  }, [event]);

  useEffect(() => {
    // Simulate recap generation
    if (event && !event.recapGenerated && isPremium) {
      setIsGenerating(true);
      const timer = setTimeout(() => {
        setIsGenerating(false);
        setRecapReady(true);
      }, 2000);
      return () => clearTimeout(timer);
    } else if (event?.recapGenerated) {
      setRecapReady(true);
    }
  }, [event, isPremium]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handlePlayHighlights = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Would play highlight reel video
  };

  const handleShare = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Would open share sheet
  };

  const handleDownload = () => {
    if (!checkPremium('HD Downloads', 'Download the highlight reel in full quality')) {
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (!event) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>Event not found</Text>
      </View>
    );
  }

  if (!isPremium) {
    return (
      <View className="flex-1" style={{ backgroundColor: colors.bg }}>
        <SafeAreaView edges={['top']} className="flex-1">
          <View
            className="flex-row items-center px-4 py-3 border-b"
            style={{ borderColor: colors.border }}
          >
            <Pressable onPress={handleBack} className="mr-4">
              <ArrowLeft size={24} color={colors.text} />
            </Pressable>
            <Text className="font-semibold text-lg" style={{ color: colors.text }}>
              AI Recap
            </Text>
          </View>

          <View className="flex-1 items-center justify-center px-8">
            <View
              className="w-24 h-24 rounded-full items-center justify-center mb-6"
              style={{ backgroundColor: `${colors.accent}20` }}
            >
              <Crown size={48} color={colors.accent} />
            </View>
            <Text className="text-2xl font-bold text-center mb-2" style={{ color: colors.text }}>
              Premium Feature
            </Text>
            <Text className="text-center mb-8" style={{ color: colors.muted }}>
              Unlock AI Recap to get a highlight reel video, best photos grid, and fun group stats
              for your events.
            </Text>
            <Pressable
              onPress={() => checkPremium('AI Recap', 'Get AI-powered event recaps')}
              className="rounded-xl px-8 py-4"
              style={{ backgroundColor: colors.accent }}
            >
              <Text className="font-semibold text-white">Unlock Premium</Text>
            </Pressable>
          </View>
        </SafeAreaView>
        <PaywallComponent />
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center justify-between px-4 py-3 border-b"
          style={{ borderColor: colors.border }}
        >
          <View className="flex-row items-center">
            <Pressable onPress={handleBack} className="mr-4">
              <ArrowLeft size={24} color={colors.text} />
            </Pressable>
            <View>
              <Text className="font-semibold text-lg" style={{ color: colors.text }}>
                AI Recap
              </Text>
              <Text className="text-sm" style={{ color: colors.muted }}>
                {event.title}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center" style={{ gap: 12 }}>
            <Pressable onPress={handleShare}>
              <Share2 size={22} color={colors.text} />
            </Pressable>
            <Pressable onPress={handleDownload}>
              <Download size={22} color={colors.text} />
            </Pressable>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {isGenerating ? (
            <View className="items-center justify-center py-20">
              <View
                className="w-20 h-20 rounded-full items-center justify-center mb-4"
                style={{ backgroundColor: `${colors.accent}20` }}
              >
                <Sparkles size={40} color={colors.accent} />
              </View>
              <Text className="text-lg font-medium" style={{ color: colors.text }}>
                Generating your recap...
              </Text>
              <Text className="mt-2" style={{ color: colors.muted }}>
                This may take a moment
              </Text>
            </View>
          ) : (
            <>
              {/* Highlight Reel Preview */}
              <Pressable
                onPress={handlePlayHighlights}
                className="mx-4 mt-4 rounded-2xl overflow-hidden"
              >
                <View style={{ height: 200 }}>
                  {stats?.topPhotos[0] ? (
                    <Image
                      source={{ uri: stats.topPhotos[0].mediaUrl }}
                      style={{ width: '100%', height: '100%' }}
                      contentFit="cover"
                    />
                  ) : (
                    <LinearGradient
                      colors={[colors.accent, `${colors.accent}60`]}
                      style={{ flex: 1 }}
                    />
                  )}
                  <View
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: 'rgba(0,0,0,0.4)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View
                      className="w-16 h-16 rounded-full items-center justify-center"
                      style={{ backgroundColor: 'rgba(255,255,255,0.9)' }}
                    >
                      <Play size={32} color={colors.accent} fill={colors.accent} />
                    </View>
                    <Text className="text-white font-semibold mt-3">Play Highlight Reel</Text>
                  </View>
                </View>
              </Pressable>

              {/* Stats Cards */}
              <View className="px-4 mt-6">
                <Text className="text-xl font-bold mb-4" style={{ color: colors.text }}>
                  Event Stats
                </Text>

                <View className="flex-row flex-wrap" style={{ gap: 12 }}>
                  {/* Duration */}
                  <Animated.View
                    entering={FadeInDown.delay(0).springify()}
                    className="rounded-2xl p-4"
                    style={{ backgroundColor: colors.card, width: (width - 44) / 2 }}
                  >
                    <Zap size={24} color={colors.accent} />
                    <Text className="text-2xl font-bold mt-2" style={{ color: colors.text }}>
                      {stats?.duration || 0}min
                    </Text>
                    <Text style={{ color: colors.muted }}>Duration</Text>
                  </Animated.View>

                  {/* Photos */}
                  <Animated.View
                    entering={FadeInDown.delay(100).springify()}
                    className="rounded-2xl p-4"
                    style={{ backgroundColor: colors.card, width: (width - 44) / 2 }}
                  >
                    <Camera size={24} color="#00D4FF" />
                    <Text className="text-2xl font-bold mt-2" style={{ color: colors.text }}>
                      {stats?.photoCount || 0}
                    </Text>
                    <Text style={{ color: colors.muted }}>Photos</Text>
                  </Animated.View>

                  {/* Reactions */}
                  <Animated.View
                    entering={FadeInDown.delay(200).springify()}
                    className="rounded-2xl p-4"
                    style={{ backgroundColor: colors.card, width: (width - 44) / 2 }}
                  >
                    <Heart size={24} color="#EF4444" />
                    <Text className="text-2xl font-bold mt-2" style={{ color: colors.text }}>
                      {stats?.totalReactions || 0}
                    </Text>
                    <Text style={{ color: colors.muted }}>Reactions</Text>
                  </Animated.View>

                  {/* Participants */}
                  <Animated.View
                    entering={FadeInDown.delay(300).springify()}
                    className="rounded-2xl p-4"
                    style={{ backgroundColor: colors.card, width: (width - 44) / 2 }}
                  >
                    <Text className="text-2xl">👥</Text>
                    <Text className="text-2xl font-bold mt-2" style={{ color: colors.text }}>
                      {event.participants.length}
                    </Text>
                    <Text style={{ color: colors.muted }}>People</Text>
                  </Animated.View>
                </View>
              </View>

              {/* Highlight People */}
              {(stats?.mostActive || stats?.firstPoster) && (
                <View className="px-4 mt-6">
                  <Text className="text-xl font-bold mb-4" style={{ color: colors.text }}>
                    Highlights
                  </Text>

                  <View style={{ gap: 12 }}>
                    {stats.mostActive && (
                      <Animated.View
                        entering={FadeInDown.delay(400).springify()}
                        className="rounded-2xl p-4 flex-row items-center"
                        style={{ backgroundColor: colors.card }}
                      >
                        <Text className="text-3xl mr-4">🏆</Text>
                        <View className="flex-1">
                          <Text className="font-bold" style={{ color: colors.accent }}>
                            Most Active
                          </Text>
                          <Text style={{ color: colors.text }}>{stats.mostActive.displayName}</Text>
                        </View>
                        <Image
                          source={{ uri: stats.mostActive.avatarUrl }}
                          style={{ width: 44, height: 44, borderRadius: 22 }}
                          contentFit="cover"
                        />
                      </Animated.View>
                    )}

                    {stats.firstPoster && (
                      <Animated.View
                        entering={FadeInDown.delay(500).springify()}
                        className="rounded-2xl p-4 flex-row items-center"
                        style={{ backgroundColor: colors.card }}
                      >
                        <Text className="text-3xl mr-4">🚀</Text>
                        <View className="flex-1">
                          <Text className="font-bold" style={{ color: '#4ADE80' }}>
                            First to Post
                          </Text>
                          <Text style={{ color: colors.text }}>{stats.firstPoster.displayName}</Text>
                        </View>
                        <Image
                          source={{ uri: stats.firstPoster.avatarUrl }}
                          style={{ width: 44, height: 44, borderRadius: 22 }}
                          contentFit="cover"
                        />
                      </Animated.View>
                    )}
                  </View>
                </View>
              )}

              {/* Best Photos Grid */}
              {stats?.topPhotos && stats.topPhotos.length > 0 && (
                <View className="px-4 mt-6 mb-8">
                  <Text className="text-xl font-bold mb-4" style={{ color: colors.text }}>
                    Best Moments
                  </Text>

                  <View className="flex-row flex-wrap" style={{ gap: 4 }}>
                    {stats.topPhotos.map((photo, index) => (
                      <Animated.View
                        key={photo.id}
                        entering={FadeInDown.delay(600 + index * 50).springify()}
                        style={{ width: (width - 40) / 3 }}
                      >
                        <Image
                          source={{ uri: photo.mediaUrl }}
                          style={{
                            width: '100%',
                            aspectRatio: 1,
                            borderRadius: 8,
                          }}
                          contentFit="cover"
                        />
                        {photo.reactions.length > 0 && (
                          <View
                            className="absolute bottom-2 right-2 flex-row items-center px-2 py-1 rounded-full"
                            style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
                          >
                            <Heart size={12} color="#EF4444" fill="#EF4444" />
                            <Text className="text-white text-xs ml-1">
                              {photo.reactions.length}
                            </Text>
                          </View>
                        )}
                      </Animated.View>
                    ))}
                  </View>
                </View>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      <PaywallComponent />
    </View>
  );
}
