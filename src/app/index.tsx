import React, { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, Redirect } from 'expo-router';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Users, Shield, MapPin } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';

export default function WelcomeScreen() {
  const router = useRouter();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const isOnboarded = useAppStore((s) => s.isOnboarded);

  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    glowOpacity.value = withRepeat(
      withTiming(0.8, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  // Redirect if already authenticated
  if (isAuthenticated && isOnboarded) {
    return <Redirect href="/(tabs)" />;
  }

  const handleGetStarted = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/phone-auth');
  };

  const features = [
    {
      icon: Users,
      title: 'Private Circles',
      description: 'Share only with your close friends',
    },
    {
      icon: Shield,
      title: 'True Privacy',
      description: 'No public profiles, no strangers',
    },
    {
      icon: MapPin,
      title: 'Stay Connected',
      description: 'See where your friends are',
    },
  ];

  return (
    <View className="flex-1 bg-tribes-bg">
      {/* Background gradient */}
      <LinearGradient
        colors={['#FF7B4A30', '#0C0A09', '#0C0A09']}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      />

      {/* Animated glow */}
      <Animated.View
        style={[
          glowStyle,
          {
            position: 'absolute',
            top: -100,
            left: '50%',
            marginLeft: -150,
            width: 300,
            height: 300,
            borderRadius: 150,
            backgroundColor: '#FF7B4A',
            filter: 'blur(100px)',
          },
        ]}
      />

      <SafeAreaView className="flex-1">
        <View className="flex-1 px-6 pt-16">
          {/* Logo & Title */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(800)}
            className="items-center"
          >
            <View className="w-20 h-20 rounded-3xl bg-tribes-accent items-center justify-center mb-6">
              <Text className="text-4xl">🔥</Text>
            </View>
            <Text className="text-5xl font-bold text-white mb-2">Tribes</Text>
            <Text className="text-lg text-tribes-muted text-center">
              Your inner circle, amplified
            </Text>
          </Animated.View>

          {/* Features */}
          <Animated.View
            entering={FadeInUp.delay(400).duration(800)}
            className="mt-16"
          >
            {features.map((feature, index) => (
              <View
                key={feature.title}
                className="flex-row items-center mb-6"
              >
                <View className="w-12 h-12 rounded-2xl bg-tribes-card border border-tribes-border items-center justify-center mr-4">
                  <feature.icon size={24} color="#FF7B4A" />
                </View>
                <View className="flex-1">
                  <Text className="text-white font-semibold text-lg">
                    {feature.title}
                  </Text>
                  <Text className="text-tribes-muted">
                    {feature.description}
                  </Text>
                </View>
              </View>
            ))}
          </Animated.View>

          {/* CTA Buttons */}
          <Animated.View
            entering={FadeInUp.delay(600).duration(800)}
            className="mt-auto mb-8"
          >
            <Pressable
              onPress={handleGetStarted}
              className="bg-tribes-accent py-4 rounded-2xl items-center mb-4"
              style={{
                shadowColor: '#FF7B4A',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 12,
                elevation: 8,
              }}
            >
              <Text className="text-white text-lg font-semibold">
                Get Started
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/phone-auth');
              }}
              className="py-4 items-center"
            >
              <Text className="text-tribes-muted">
                Already have an account?{' '}
                <Text className="text-tribes-accent">Sign in</Text>
              </Text>
            </Pressable>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
}
