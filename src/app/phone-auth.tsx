import React, { useState, useRef } from 'react';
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
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { ArrowRight, Phone } from 'lucide-react-native';

export default function PhoneAuthScreen() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const formatPhoneNumber = (text: string) => {
    // Remove all non-digits
    const cleaned = text.replace(/\D/g, '');

    // Format as (XXX) XXX-XXXX
    let formatted = '';
    if (cleaned.length > 0) {
      formatted = '(' + cleaned.substring(0, 3);
    }
    if (cleaned.length > 3) {
      formatted += ') ' + cleaned.substring(3, 6);
    }
    if (cleaned.length > 6) {
      formatted += '-' + cleaned.substring(6, 10);
    }

    return formatted;
  };

  const handlePhoneChange = (text: string) => {
    setPhoneNumber(formatPhoneNumber(text));
  };

  const isValidPhone = phoneNumber.replace(/\D/g, '').length === 10;

  const handleContinue = async () => {
    if (!isValidPhone) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    Keyboard.dismiss();

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      router.push('/verify-code');
    }, 1000);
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
          <Pressable className="flex-1 px-6 pt-12" onPress={Keyboard.dismiss}>
            {/* Header */}
            <Animated.View entering={FadeInDown.delay(100).duration(600)}>
              <Text className="text-5xl font-bold text-white mb-2">
                Tribes
              </Text>
              <Text className="text-lg text-tribes-muted">
                Connect with your inner circle
              </Text>
            </Animated.View>

            {/* Phone Input Section */}
            <Animated.View
              entering={FadeInUp.delay(300).duration(600)}
              className="mt-16"
            >
              <Text className="text-base text-white mb-4">
                Enter your phone number
              </Text>

              <View className="flex-row items-center bg-tribes-card rounded-2xl border border-tribes-border px-4 py-4">
                <View className="flex-row items-center mr-3">
                  <Text className="text-2xl mr-2">🇺🇸</Text>
                  <Text className="text-white text-lg">+1</Text>
                </View>
                <TextInput
                  ref={inputRef}
                  className="flex-1 text-white text-lg"
                  placeholder="(555) 123-4567"
                  placeholderTextColor="#78716C"
                  keyboardType="phone-pad"
                  value={phoneNumber}
                  onChangeText={handlePhoneChange}
                  maxLength={14}
                  autoFocus
                />
                {isValidPhone && (
                  <View className="w-6 h-6 rounded-full bg-tribes-success items-center justify-center">
                    <Text className="text-white text-sm">✓</Text>
                  </View>
                )}
              </View>

              <Text className="text-sm text-tribes-muted mt-4">
                We'll send you a verification code via SMS
              </Text>
            </Animated.View>

            {/* Continue Button */}
            <Animated.View
              entering={FadeInUp.delay(500).duration(600)}
              className="mt-auto mb-8"
            >
              <Pressable
                onPress={handleContinue}
                disabled={!isValidPhone || isLoading}
                className={`flex-row items-center justify-center py-4 rounded-2xl ${
                  isValidPhone ? 'bg-tribes-accent' : 'bg-tribes-card'
                }`}
              >
                <Text
                  className={`text-lg font-semibold mr-2 ${
                    isValidPhone ? 'text-white' : 'text-tribes-muted'
                  }`}
                >
                  {isLoading ? 'Sending...' : 'Continue'}
                </Text>
                {!isLoading && (
                  <ArrowRight
                    size={20}
                    color={isValidPhone ? '#fff' : '#78716C'}
                  />
                )}
              </Pressable>

              <Text className="text-sm text-tribes-muted text-center mt-4">
                By continuing, you agree to our{' '}
                <Text className="text-tribes-accent">Terms</Text> and{' '}
                <Text className="text-tribes-accent">Privacy Policy</Text>
              </Text>
            </Animated.View>
          </Pressable>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
