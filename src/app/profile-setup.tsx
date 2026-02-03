import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Camera, Check, User, ArrowLeft, ImageIcon } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { mockCurrentUser, vibeOptions } from '@/lib/mock-data';

export default function ProfileSetupScreen() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const setAuthenticated = useAppStore((s) => s.setAuthenticated);
  const setOnboarded = useAppStore((s) => s.setOnboarded);

  // Determine if this is edit mode (existing user)
  const isEditMode = !!currentUser;

  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [backgroundUri, setBackgroundUri] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [selectedVibe, setSelectedVibe] = useState<{
    emoji: string;
    text: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'profile' | 'vibe'>('profile');

  // Pre-fill existing user data when in edit mode
  useEffect(() => {
    if (currentUser) {
      setAvatarUri(currentUser.avatarUrl || null);
      setBackgroundUri(currentUser.backgroundUrl || null);
      setDisplayName(currentUser.displayName || '');
      setUsername(currentUser.username || '');
      if (currentUser.vibeStatus) {
        setSelectedVibe({
          emoji: currentUser.vibeStatus.emoji,
          text: currentUser.vibeStatus.text,
        });
      }
    }
  }, []);

  const pickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const pickBackgroundImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setBackgroundUri(result.assets[0].uri);
    }
  };

  const takeBackgroundPhoto = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setBackgroundUri(result.assets[0].uri);
    }
  };

  const isProfileValid = displayName.length >= 2 && username.length >= 3;

  const handleContinue = () => {
    if (step === 'profile' && isProfileValid) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setStep('vibe');
    }
  };

  const handleFinish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsLoading(true);

    // Create/update user profile
    const baseUser = currentUser || mockCurrentUser;
    const user = {
      ...baseUser,
      displayName,
      username,
      avatarUrl: avatarUri || baseUser.avatarUrl,
      backgroundUrl: backgroundUri || baseUser.backgroundUrl,
      vibeStatus: selectedVibe
        ? { ...selectedVibe, updatedAt: new Date() }
        : null,
    };

    setTimeout(() => {
      setCurrentUser(user);
      if (!isEditMode) {
        setAuthenticated(true);
        setOnboarded(true);
      }
      if (isEditMode) {
        router.back();
      } else {
        router.replace('/(tabs)');
      }
    }, 500);
  };

  const handleSelectVibe = (vibe: { emoji: string; text: string }) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedVibe(selectedVibe?.text === vibe.text ? null : vibe);
  };

  if (step === 'vibe') {
    return (
      <View className="flex-1 bg-tribes-bg">
        <LinearGradient
          colors={['#FF7B4A20', '#0C0A09']}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 300,
          }}
        />
        <SafeAreaView className="flex-1">
          {isEditMode && (
            <View className="flex-row items-center px-4 py-3">
              <Pressable onPress={() => router.back()} className="mr-4">
                <ArrowLeft size={24} color="#fff" />
              </Pressable>
              <Text className="text-white font-semibold text-lg">Edit Profile</Text>
            </View>
          )}
          <View className="flex-1 px-6 pt-8">
            {/* Header */}
            <Animated.View entering={FadeInDown.delay(100).duration(600)}>
              <Text className="text-3xl font-bold text-white mb-2">
                {isEditMode ? 'Update your vibe' : "What's your vibe?"}
              </Text>
              <Text className="text-base text-tribes-muted">
                Let your circle know how you're feeling {isEditMode ? '' : '(optional)'}
              </Text>
            </Animated.View>

            {/* Vibe Options Grid */}
            <Animated.View
              entering={FadeInUp.delay(300).duration(600)}
              className="mt-8"
            >
              <View className="flex-row flex-wrap" style={{ gap: 12 }}>
                {vibeOptions.map((vibe) => {
                  const isSelected = selectedVibe?.text === vibe.text;
                  return (
                    <Pressable
                      key={vibe.text}
                      onPress={() => handleSelectVibe(vibe)}
                      className={`flex-row items-center px-4 py-3 rounded-full border ${
                        isSelected
                          ? 'bg-tribes-accent/20 border-tribes-accent'
                          : 'bg-tribes-card border-tribes-border'
                      }`}
                    >
                      <Text className="text-xl mr-2">{vibe.emoji}</Text>
                      <Text className="text-white">{vibe.text}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Animated.View>

            {/* Buttons */}
            <View className="mt-auto mb-8">
              <Pressable
                onPress={handleFinish}
                disabled={isLoading}
                className="bg-tribes-accent py-4 rounded-2xl items-center"
              >
                <Text className="text-lg font-semibold text-white">
                  {isLoading ? 'Saving...' : isEditMode ? 'Save Changes' : "Let's go!"}
                </Text>
              </Pressable>

              {!isEditMode && (
                <Pressable
                  onPress={() => {
                    setSelectedVibe(null);
                    handleFinish();
                  }}
                  className="py-4 items-center"
                >
                  <Text className="text-tribes-muted">Skip for now</Text>
                </Pressable>
              )}
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-tribes-bg">
      <LinearGradient
        colors={['#FF7B4A20', '#0C0A09']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
      />
      <SafeAreaView className="flex-1">
        {isEditMode && (
          <View className="flex-row items-center px-4 py-3">
            <Pressable onPress={() => router.back()} className="mr-4">
              <ArrowLeft size={24} color="#fff" />
            </Pressable>
            <Text className="text-white font-semibold text-lg">Edit Profile</Text>
          </View>
        )}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: isEditMode ? 16 : 32 }}
            keyboardShouldPersistTaps="handled"
          >
            <Pressable onPress={Keyboard.dismiss}>
              {/* Header */}
              <Animated.View entering={FadeInDown.delay(100).duration(600)}>
                <Text className="text-3xl font-bold text-white mb-2">
                  {isEditMode ? 'Edit your profile' : 'Set up your profile'}
                </Text>
                <Text className="text-base text-tribes-muted">
                  {isEditMode ? 'Update your name, username, or photos' : 'This is how your friends will see you'}
                </Text>
              </Animated.View>

              {/* Background Image Picker (Edit mode only) */}
              {isEditMode && (
                <Animated.View
                  entering={FadeInUp.delay(200).duration(600)}
                  className="mt-6 mb-4"
                >
                  <Text className="text-sm text-tribes-muted mb-2">
                    Background Image
                  </Text>
                  <Pressable
                    onPress={pickBackgroundImage}
                    onLongPress={takeBackgroundPhoto}
                    className="rounded-2xl overflow-hidden border border-tribes-border"
                    style={{ height: 120 }}
                  >
                    {backgroundUri ? (
                      <Image
                        source={{ uri: backgroundUri }}
                        style={{ width: '100%', height: '100%' }}
                        contentFit="cover"
                      />
                    ) : (
                      <LinearGradient
                        colors={['#FF7B4A30', '#1C1917']}
                        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
                      >
                        <ImageIcon size={32} color="#78716C" />
                        <Text className="text-tribes-muted text-sm mt-2">Tap to choose, hold to take photo</Text>
                      </LinearGradient>
                    )}
                    <View className="absolute bottom-2 right-2 bg-black/50 rounded-full p-2 flex-row items-center">
                      <Camera size={14} color="#fff" />
                      <Text className="text-white text-xs ml-1">Change</Text>
                    </View>
                  </Pressable>
                </Animated.View>
              )}

              {/* Avatar Picker */}
              <Animated.View
                entering={FadeInUp.delay(300).duration(600)}
                className={`items-center ${isEditMode ? 'mt-4' : 'mt-10'} mb-8`}
              >
                <Text className="text-sm text-tribes-muted mb-2 self-start">
                  Profile Photo
                </Text>
                <Pressable onPress={pickImage} className="self-center">
                  <View className="w-32 h-32 rounded-full bg-tribes-card border-2 border-tribes-border items-center justify-center overflow-hidden">
                    {avatarUri ? (
                      <Image
                        source={{ uri: avatarUri }}
                        style={{ width: '100%', height: '100%' }}
                        contentFit="cover"
                      />
                    ) : (
                      <User size={48} color="#78716C" />
                    )}
                  </View>
                  <View className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-tribes-accent items-center justify-center border-4 border-tribes-bg">
                    <Camera size={18} color="#fff" />
                  </View>
                </Pressable>
              </Animated.View>

              {/* Form Fields */}
              <Animated.View entering={FadeInUp.delay(400).duration(600)}>
                <Text className="text-sm text-tribes-muted mb-2">
                  Display Name
                </Text>
                <TextInput
                  className="bg-tribes-card border border-tribes-border rounded-xl px-4 py-4 text-white text-lg mb-6"
                  placeholder="Your name"
                  placeholderTextColor="#78716C"
                  value={displayName}
                  onChangeText={setDisplayName}
                  autoCapitalize="words"
                />

                <Text className="text-sm text-tribes-muted mb-2">Username</Text>
                <View className="flex-row items-center bg-tribes-card border border-tribes-border rounded-xl px-4">
                  <Text className="text-tribes-muted text-lg">@</Text>
                  <TextInput
                    className="flex-1 py-4 text-white text-lg ml-1"
                    placeholder="username"
                    placeholderTextColor="#78716C"
                    value={username}
                    onChangeText={(text) =>
                      setUsername(text.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                    }
                    autoCapitalize="none"
                  />
                  {username.length >= 3 && (
                    <View className="w-6 h-6 rounded-full bg-tribes-success items-center justify-center">
                      <Check size={14} color="#fff" />
                    </View>
                  )}
                </View>
              </Animated.View>
            </Pressable>
          </ScrollView>

          {/* Continue Button */}
          <Animated.View
            entering={FadeInUp.delay(500).duration(600)}
            className="px-6 pb-8"
          >
            <Pressable
              onPress={handleContinue}
              disabled={!isProfileValid}
              className={`py-4 rounded-2xl items-center ${
                isProfileValid ? 'bg-tribes-accent' : 'bg-tribes-card'
              }`}
            >
              <Text
                className={`text-lg font-semibold ${
                  isProfileValid ? 'text-white' : 'text-tribes-muted'
                }`}
              >
                {isEditMode ? 'Next' : 'Continue'}
              </Text>
            </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
