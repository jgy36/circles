import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, RefreshCw } from 'lucide-react-native';

const CODE_LENGTH = 6;

export default function VerifyCodeScreen() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const inputRef = useRef<TextInput>(null);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const handleCodeChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(cleaned);
    setError('');

    if (cleaned.length === CODE_LENGTH) {
      verifyCode(cleaned);
    }
  };

  const verifyCode = async (codeToVerify: string) => {
    Keyboard.dismiss();
    setIsLoading(true);

    // Simulate API verification
    setTimeout(() => {
      // For demo, accept any code
      if (codeToVerify === '123456' || true) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.push('/profile-setup');
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError('Invalid code. Please try again.');
        setCode('');
        shakeX.value = withSequence(
          withSpring(-10, { damping: 2 }),
          withSpring(10, { damping: 2 }),
          withSpring(-10, { damping: 2 }),
          withSpring(0, { damping: 2 })
        );
      }
      setIsLoading(false);
    }, 1000);
  };

  const handleResend = () => {
    if (resendTimer > 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setResendTimer(30);
    setCode('');
    setError('');
    // Simulate resending code
  };

  const renderCodeBoxes = () => {
    const boxes = [];
    for (let i = 0; i < CODE_LENGTH; i++) {
      const isFilled = i < code.length;
      const isNext = i === code.length;

      boxes.push(
        <View
          key={i}
          className={`w-12 h-14 rounded-xl items-center justify-center border-2 ${
            error
              ? 'border-tribes-error bg-tribes-error/10'
              : isFilled
                ? 'border-tribes-accent bg-tribes-accent/20'
                : isNext
                  ? 'border-tribes-accent bg-tribes-card'
                  : 'border-tribes-border bg-tribes-card'
          }`}
        >
          <Text className="text-2xl font-bold text-white">
            {code[i] || ''}
          </Text>
        </View>
      );
    }
    return boxes;
  };

  return (
    <View className="flex-1 bg-tribes-bg">
      <LinearGradient
        colors={['#FF7B4A20', '#0C0A09']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
      />
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <Pressable className="flex-1 px-6" onPress={Keyboard.dismiss}>
            {/* Back Button */}
            <Pressable
              onPress={() => router.back()}
              className="w-10 h-10 rounded-full bg-tribes-card items-center justify-center mt-2"
            >
              <ArrowLeft size={20} color="#fff" />
            </Pressable>

            {/* Header */}
            <Animated.View
              entering={FadeInDown.delay(100).duration(600)}
              className="mt-8"
            >
              <Text className="text-3xl font-bold text-white mb-2">
                Verify your number
              </Text>
              <Text className="text-base text-tribes-muted">
                Enter the 6-digit code sent to your phone
              </Text>
            </Animated.View>

            {/* Code Input */}
            <Animated.View
              entering={FadeInUp.delay(300).duration(600)}
              style={shakeStyle}
              className="mt-12"
            >
              <Pressable
                onPress={() => inputRef.current?.focus()}
                className="flex-row justify-between"
              >
                {renderCodeBoxes()}
              </Pressable>

              <TextInput
                ref={inputRef}
                className="absolute opacity-0 w-full h-full"
                keyboardType="number-pad"
                value={code}
                onChangeText={handleCodeChange}
                maxLength={CODE_LENGTH}
                autoFocus
              />

              {error ? (
                <Text className="text-tribes-error text-center mt-4">
                  {error}
                </Text>
              ) : isLoading ? (
                <Text className="text-tribes-muted text-center mt-4">
                  Verifying...
                </Text>
              ) : null}
            </Animated.View>

            {/* Resend */}
            <Animated.View
              entering={FadeInUp.delay(500).duration(600)}
              className="mt-8 items-center"
            >
              <Pressable
                onPress={handleResend}
                disabled={resendTimer > 0}
                className="flex-row items-center"
              >
                <RefreshCw
                  size={16}
                  color={resendTimer > 0 ? '#78716C' : '#FF7B4A'}
                />
                <Text
                  className={`ml-2 ${
                    resendTimer > 0 ? 'text-tribes-muted' : 'text-tribes-accent'
                  }`}
                >
                  {resendTimer > 0
                    ? `Resend code in ${resendTimer}s`
                    : 'Resend code'}
                </Text>
              </Pressable>
            </Animated.View>
          </Pressable>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
