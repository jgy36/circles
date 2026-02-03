import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Check } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';
import { availableReactions } from '@/lib/mock-data';

export default function PreferencesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const currentUser = useAppStore((s) => s.currentUser);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  const [selectedEmoji, setSelectedEmoji] = useState<string>(
    currentUser?.defaultReactionEmoji || '❤️'
  );

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleSelectEmoji = (emoji: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedEmoji(emoji);

    // Save to user profile
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        defaultReactionEmoji: emoji,
      });
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center px-4 py-3 border-b"
          style={{ borderColor: colors.border }}
        >
          <Pressable onPress={handleBack} className="mr-4">
            <ArrowLeft size={24} color={colors.text} />
          </Pressable>
          <Text style={{ color: colors.text }} className="font-semibold text-lg">
            Preferences
          </Text>
        </View>

        <ScrollView className="flex-1 px-4 py-6">
          {/* Default Reaction Emoji */}
          <View className="mb-8">
            <Text style={{ color: colors.text }} className="font-semibold text-lg mb-2">
              Default Reaction
            </Text>
            <Text style={{ color: colors.muted }} className="text-sm mb-4">
              This emoji will be sent when you double-tap a post
            </Text>

            {/* Current Selection Preview */}
            <View
              className="flex-row items-center p-4 rounded-2xl mb-4"
              style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
            >
              <Text className="text-4xl mr-4">{selectedEmoji}</Text>
              <View className="flex-1">
                <Text style={{ color: colors.text }} className="font-medium">
                  Current default
                </Text>
                <Text style={{ color: colors.muted }} className="text-sm">
                  Double-tap any post to react with {selectedEmoji}
                </Text>
              </View>
            </View>

            {/* Emoji Grid */}
            <Text style={{ color: colors.muted }} className="text-sm mb-3">
              Choose your default reaction
            </Text>
            <View className="flex-row flex-wrap" style={{ gap: 10 }}>
              {availableReactions.map((emoji) => {
                const isSelected = selectedEmoji === emoji;
                return (
                  <Pressable
                    key={emoji}
                    onPress={() => handleSelectEmoji(emoji)}
                    className="w-14 h-14 rounded-xl items-center justify-center"
                    style={{
                      backgroundColor: isSelected ? `${colors.accent}30` : colors.card,
                      borderWidth: isSelected ? 2 : 1,
                      borderColor: isSelected ? colors.accent : colors.border,
                    }}
                  >
                    <Text className="text-2xl">{emoji}</Text>
                    {isSelected && (
                      <View
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full items-center justify-center"
                        style={{ backgroundColor: colors.accent }}
                      >
                        <Check size={12} color="#fff" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Divider */}
          <View className="h-px mb-6" style={{ backgroundColor: colors.border }} />

          {/* More preferences can be added here */}
          <Text style={{ color: colors.muted }} className="text-sm text-center">
            More preferences coming soon
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
