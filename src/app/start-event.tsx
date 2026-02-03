import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Sparkles, Calendar, Users } from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore } from '@/lib/store';

export default function StartEventScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { circleId } = useLocalSearchParams<{ circleId: string }>();

  const circles = useAppStore((s) => s.circles);
  const createEvent = useAppStore((s) => s.createEvent);

  const circle = circles.find((c) => c.id === circleId);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleStartEvent = () => {
    if (!title.trim() || !circleId) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsCreating(true);

    const event = createEvent(circleId, title.trim(), description.trim() || undefined);

    if (event) {
      router.replace(`/event-mode?eventId=${event.id}`);
    } else {
      setIsCreating(false);
    }
  };

  if (!circle) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>Circle not found</Text>
      </View>
    );
  }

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
          <Text className="font-semibold text-lg" style={{ color: colors.text }}>
            Start Event
          </Text>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <View className="flex-1 px-4 pt-6">
            {/* Circle Info */}
            <View
              className="flex-row items-center rounded-2xl p-4 mb-6"
              style={{ backgroundColor: colors.card }}
            >
              <View
                className="w-12 h-12 rounded-full items-center justify-center mr-4"
                style={{ backgroundColor: `${colors.accent}20` }}
              >
                <Users size={24} color={colors.accent} />
              </View>
              <View>
                <Text className="font-semibold" style={{ color: colors.text }}>
                  {circle.name}
                </Text>
                <Text className="text-sm" style={{ color: colors.muted }}>
                  {circle.memberCount} members will be notified
                </Text>
              </View>
            </View>

            {/* Event Icon */}
            <View className="items-center mb-6">
              <View
                className="w-20 h-20 rounded-full items-center justify-center mb-4"
                style={{ backgroundColor: `${colors.accent}20` }}
              >
                <Sparkles size={40} color={colors.accent} />
              </View>
              <Text className="text-center" style={{ color: colors.muted }}>
                Start a shared event for your circle
              </Text>
            </View>

            {/* Title Input */}
            <View className="mb-4">
              <Text className="font-medium mb-2" style={{ color: colors.text }}>
                Event Title *
              </Text>
              <TextInput
                className="rounded-xl px-4 py-4"
                style={{
                  backgroundColor: colors.card,
                  color: colors.text,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
                placeholder="e.g. Jake's Birthday, Road Trip, Friday Night"
                placeholderTextColor={colors.muted}
                value={title}
                onChangeText={setTitle}
                autoFocus
              />
            </View>

            {/* Description Input */}
            <View className="mb-6">
              <Text className="font-medium mb-2" style={{ color: colors.text }}>
                Description (optional)
              </Text>
              <TextInput
                className="rounded-xl px-4 py-4"
                style={{
                  backgroundColor: colors.card,
                  color: colors.text,
                  borderWidth: 1,
                  borderColor: colors.border,
                  minHeight: 100,
                }}
                placeholder="What's the plan?"
                placeholderTextColor={colors.muted}
                value={description}
                onChangeText={setDescription}
                multiline
                textAlignVertical="top"
              />
            </View>

            {/* Info Cards */}
            <View
              className="rounded-2xl p-4 mb-4"
              style={{ backgroundColor: `${colors.accent}10` }}
            >
              <View className="flex-row items-center mb-2">
                <Calendar size={18} color={colors.accent} />
                <Text className="font-medium ml-2" style={{ color: colors.accent }}>
                  What happens during an event?
                </Text>
              </View>
              <Text className="text-sm" style={{ color: colors.muted }}>
                • Everyone can post photos & videos to a shared timeline{'\n'}
                • See where friends are on the event map{'\n'}
                • Plan together with a shared itinerary{'\n'}
                • Get fun roles & AI recaps when it ends
              </Text>
            </View>
          </View>

          {/* Start Button */}
          <SafeAreaView edges={['bottom']}>
            <View className="px-4 pb-4">
              <Pressable
                onPress={handleStartEvent}
                disabled={!title.trim() || isCreating}
                className="rounded-xl py-4 items-center"
                style={{
                  backgroundColor: title.trim() ? colors.accent : colors.border,
                  opacity: isCreating ? 0.7 : 1,
                }}
              >
                <Text className="font-semibold text-lg text-white">
                  {isCreating ? 'Starting...' : 'Start Event'}
                </Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
