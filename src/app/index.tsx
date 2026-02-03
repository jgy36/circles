import React, { useEffect } from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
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
  withDelay,
  withSequence,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Users, Shield, MapPin } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';

const { width } = Dimensions.get('window');

// Animated circle component
function FloatingCircle({
  size,
  initialX,
  initialY,
  delay,
  color
}: {
  size: number;
  initialX: number;
  initialY: number;
  delay: number;
  color: string;
}) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Entrance animation
    scale.value = withDelay(delay, withTiming(1, { duration: 800 }));
    opacity.value = withDelay(delay, withTiming(0.6, { duration: 800 }));

    // Floating animation
    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-15, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(15, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    translateX.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(10, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(-10, { duration: 3000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          position: 'absolute',
          left: initialX,
          top: initialY,
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          backgroundColor: `${color}15`,
        },
      ]}
    />
  );
}

// Concentric circles for logo
function ConcentricCircles() {
  const rotation = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 20000, easing: Easing.linear }),
      -1,
      false
    );
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }, { scale: pulse.value }],
  }));

  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-rotation.value * 0.5}deg` }],
  }));

  return (
    <View className="items-center justify-center mb-6">
      {/* Outer ring */}
      <Animated.View
        style={[
          outerStyle,
          {
            width: 100,
            height: 100,
            borderRadius: 50,
            borderWidth: 2,
            borderColor: '#FF7B4A',
            borderStyle: 'dashed',
            position: 'absolute',
          },
        ]}
      />
      {/* Middle ring */}
      <Animated.View
        style={[
          innerStyle,
          {
            width: 80,
            height: 80,
            borderRadius: 40,
            borderWidth: 2,
            borderColor: '#FF7B4A80',
            position: 'absolute',
          },
        ]}
      />
      {/* Inner circle with gradient */}
      <LinearGradient
        colors={['#FF7B4A', '#FF4A6B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: 60,
          height: 60,
          borderRadius: 30,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View className="w-8 h-8 rounded-full bg-white/20" />
      </LinearGradient>
    </View>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const isOnboarded = useAppStore((s) => s.isOnboarded);

  const glowOpacity = useSharedValue(0.3);
  const glowScale = useSharedValue(1);

  useEffect(() => {
    glowOpacity.value = withRepeat(
      withTiming(0.7, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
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
      {/* Background gradient - deeper, more modern */}
      <LinearGradient
        colors={['#1a0a1e', '#0C0A09', '#0a0f14']}
        locations={[0, 0.5, 1]}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      />

      {/* Animated floating circles background */}
      <FloatingCircle size={120} initialX={-30} initialY={80} delay={0} color="#FF7B4A" />
      <FloatingCircle size={80} initialX={width - 60} initialY={150} delay={200} color="#FF4A6B" />
      <FloatingCircle size={60} initialX={40} initialY={300} delay={400} color="#FF7B4A" />
      <FloatingCircle size={100} initialX={width - 100} initialY={400} delay={300} color="#FF6B9D" />
      <FloatingCircle size={50} initialX={width / 2 - 25} initialY={500} delay={500} color="#FF7B4A" />

      {/* Animated glow - centered behind logo */}
      <Animated.View
        style={[
          glowStyle,
          {
            position: 'absolute',
            top: 100,
            left: width / 2 - 100,
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: '#FF7B4A',
          },
        ]}
      />

      <SafeAreaView className="flex-1">
        <View className="flex-1 px-6 pt-12">
          {/* Logo & Title */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(800)}
            className="items-center"
          >
            <ConcentricCircles />
            <Text className="text-5xl font-bold text-white mb-2 tracking-tight">
              Circlez
            </Text>
            <Text className="text-lg text-tribes-muted text-center">
              Your inner circle, amplified
            </Text>
          </Animated.View>

          {/* Features */}
          <Animated.View
            entering={FadeInUp.delay(400).duration(800)}
            className="mt-12"
          >
            {features.map((feature, index) => (
              <Animated.View
                key={feature.title}
                entering={FadeInUp.delay(500 + index * 100).duration(600)}
                className="flex-row items-center mb-5"
              >
                <View
                  className="w-12 h-12 rounded-full items-center justify-center mr-4"
                  style={{
                    borderWidth: 1.5,
                    borderColor: '#FF7B4A40',
                    backgroundColor: '#FF7B4A10',
                  }}
                >
                  <feature.icon size={22} color="#FF7B4A" />
                </View>
                <View className="flex-1">
                  <Text className="text-white font-semibold text-lg">
                    {feature.title}
                  </Text>
                  <Text className="text-tribes-muted">
                    {feature.description}
                  </Text>
                </View>
              </Animated.View>
            ))}
          </Animated.View>

          {/* CTA Buttons */}
          <Animated.View
            entering={FadeInUp.delay(800).duration(800)}
            className="mt-auto mb-8"
          >
            <Pressable
              onPress={handleGetStarted}
              style={{
                shadowColor: '#FF7B4A',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.5,
                shadowRadius: 16,
                elevation: 12,
              }}
            >
              <LinearGradient
                colors={['#FF7B4A', '#FF4A6B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  paddingVertical: 18,
                  borderRadius: 28,
                  alignItems: 'center',
                }}
              >
                <Text className="text-white text-lg font-semibold">
                  Get Started
                </Text>
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/phone-auth');
              }}
              className="py-4 items-center mt-2"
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
