import React, { useMemo, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { PartyPopper, ChevronRight, Lock } from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore } from '@/lib/store';
import { usePremiumFeature } from '@/components/PaywallModal';

const { width } = Dimensions.get('window');

const roleColors: Record<string, string> = {
  photographer: '#FF7B4A',
  cameraman: '#00D4FF',
  mvp: '#F59E0B',
  energy: '#4ADE80',
  ghost: '#78716C',
};

export default function EventRolesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();

  const events = useAppStore((s) => s.events);
  const { isPremium, checkPremium, PaywallComponent } = usePremiumFeature();

  const event = useMemo(() => events.find((e) => e.id === eventId), [events, eventId]);

  const confettiScale = useSharedValue(0);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    confettiScale.value = withDelay(300, withSpring(1, { damping: 8 }));
  }, []);

  const confettiStyle = useAnimatedStyle(() => ({
    transform: [{ scale: confettiScale.value }],
  }));

  const handleViewRecap = () => {
    if (!checkPremium('AI Recap', 'Get a highlight reel video and group stats')) {
      return;
    }
    router.push(`/event-recap?eventId=${eventId}`);
  };

  const handleViewAlbum = () => {
    router.push(`/event-album?eventId=${eventId}`);
  };

  const handleContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.replace('/(tabs)');
  };

  if (!event) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>Event not found</Text>
      </View>
    );
  }

  const roles = event.roles || [];

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <LinearGradient
        colors={[`${colors.accent}30`, colors.bg]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
      />

      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="items-center pt-8 pb-6">
            <Animated.View style={confettiStyle}>
              <View
                className="w-24 h-24 rounded-full items-center justify-center mb-4"
                style={{ backgroundColor: `${colors.accent}20` }}
              >
                <PartyPopper size={48} color={colors.accent} />
              </View>
            </Animated.View>

            <Text className="text-3xl font-bold text-center" style={{ color: colors.text }}>
              Event Ended!
            </Text>
            <Text className="text-lg mt-2" style={{ color: colors.muted }}>
              {event.title}
            </Text>
            <Text className="text-sm mt-1" style={{ color: colors.muted }}>
              {event.posts.length} moments captured • {event.participants.length} people
            </Text>
          </View>

          {/* Roles Section */}
          <View className="px-4 mb-8">
            <Text className="text-xl font-bold mb-4" style={{ color: colors.text }}>
              Event Roles
            </Text>

            {roles.length === 0 ? (
              <View
                className="rounded-2xl p-6 items-center"
                style={{ backgroundColor: colors.card }}
              >
                <Text style={{ color: colors.muted }}>No roles to show yet</Text>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                {roles.map((role, index) => (
                  <Animated.View
                    key={`${role.userId}-${role.role}`}
                    entering={FadeInDown.delay(index * 100).springify()}
                  >
                    <Pressable
                      onPress={() => router.push(`/user-profile?userId=${role.userId}`)}
                      className="rounded-2xl p-4 flex-row items-center"
                      style={{ backgroundColor: colors.card }}
                    >
                      {/* Emoji */}
                      <View
                        className="w-14 h-14 rounded-full items-center justify-center mr-4"
                        style={{ backgroundColor: `${roleColors[role.role]}20` }}
                      >
                        <Text className="text-3xl">{role.roleEmoji}</Text>
                      </View>

                      {/* User Info */}
                      <View className="flex-1">
                        <Text
                          className="font-bold"
                          style={{ color: roleColors[role.role] || colors.accent }}
                        >
                          {role.roleTitle}
                        </Text>
                        <View className="flex-row items-center mt-1">
                          <Image
                            source={{ uri: role.user.avatarUrl }}
                            style={{ width: 24, height: 24, borderRadius: 12 }}
                            contentFit="cover"
                          />
                          <Text className="ml-2 font-medium" style={{ color: colors.text }}>
                            {role.user.displayName}
                          </Text>
                        </View>
                        {role.stat && (
                          <Text className="text-sm mt-1" style={{ color: colors.muted }}>
                            {role.stat}
                          </Text>
                        )}
                      </View>

                      <ChevronRight size={20} color={colors.muted} />
                    </Pressable>
                  </Animated.View>
                ))}
              </View>
            )}
          </View>

          {/* Action Cards */}
          <View className="px-4 mb-8" style={{ gap: 12 }}>
            {/* AI Recap Card */}
            <Pressable
              onPress={handleViewRecap}
              className="rounded-2xl overflow-hidden"
            >
              <LinearGradient
                colors={[colors.accent, `${colors.accent}80`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ padding: 20 }}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <View className="flex-row items-center mb-2">
                      <Text className="text-white font-bold text-lg">AI Recap</Text>
                      {!isPremium && (
                        <View className="ml-2 px-2 py-0.5 rounded-full bg-white/20">
                          <Lock size={12} color="#fff" />
                        </View>
                      )}
                    </View>
                    <Text className="text-white/80">
                      Highlight reel, best moments, and group stats
                    </Text>
                  </View>
                  <ChevronRight size={24} color="#fff" />
                </View>
              </LinearGradient>
            </Pressable>

            {/* Event Album Card */}
            <Pressable
              onPress={handleViewAlbum}
              className="rounded-2xl p-5 flex-row items-center justify-between"
              style={{ backgroundColor: colors.card }}
            >
              <View>
                <Text className="font-bold text-lg" style={{ color: colors.text }}>
                  Event Album
                </Text>
                <Text style={{ color: colors.muted }}>
                  {event.posts.length} photos & videos
                </Text>
              </View>
              <ChevronRight size={24} color={colors.muted} />
            </Pressable>
          </View>

          <View className="h-8" />
        </ScrollView>

        {/* Continue Button */}
        <View className="px-4 pb-4">
          <Pressable
            onPress={handleContinue}
            className="rounded-xl py-4 items-center"
            style={{ backgroundColor: colors.accent }}
          >
            <Text className="font-semibold text-white text-lg">Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <PaywallComponent />
    </View>
  );
}
