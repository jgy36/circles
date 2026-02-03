import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Calendar, Camera, Users, ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore, CircleEvent } from '@/lib/store';

export default function PastEventsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { circleId } = useLocalSearchParams<{ circleId: string }>();

  const events = useAppStore((s) => s.events);
  const circles = useAppStore((s) => s.circles);

  const circle = circles.find((c) => c.id === circleId);

  const pastEvents = useMemo(() => {
    return events
      .filter((e) => e.circleId === circleId && (e.status === 'ended' || e.status === 'archived'))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [events, circleId]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleEventPress = (event: CircleEvent) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/event-album?eventId=${event.id}`);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDuration = (start: Date, end?: Date) => {
    if (!end) return '';
    const duration = Math.round(
      (new Date(end).getTime() - new Date(start).getTime()) / 1000 / 60
    );
    if (duration < 60) return `${duration}min`;
    const hours = Math.floor(duration / 60);
    const mins = duration % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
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
          <View>
            <Text className="font-semibold text-lg" style={{ color: colors.text }}>
              Past Events
            </Text>
            {circle && (
              <Text className="text-sm" style={{ color: colors.muted }}>
                {circle.name}
              </Text>
            )}
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {pastEvents.length === 0 ? (
            <View className="items-center justify-center py-20">
              <Calendar size={48} color={colors.muted} />
              <Text className="text-lg font-medium mt-4" style={{ color: colors.text }}>
                No past events
              </Text>
              <Text className="text-center mt-2 px-8" style={{ color: colors.muted }}>
                Events you host or join will appear here after they end
              </Text>
            </View>
          ) : (
            <View className="px-4 py-4" style={{ gap: 16 }}>
              {pastEvents.map((event) => {
                // Get first photo as cover
                const coverPhoto = event.posts[0]?.mediaUrl;

                return (
                  <Pressable
                    key={event.id}
                    onPress={() => handleEventPress(event)}
                    className="rounded-2xl overflow-hidden"
                    style={{ backgroundColor: colors.card }}
                  >
                    {/* Cover Image or Gradient */}
                    <View style={{ height: 120 }}>
                      {coverPhoto ? (
                        <Image
                          source={{ uri: coverPhoto }}
                          style={{ width: '100%', height: '100%' }}
                          contentFit="cover"
                        />
                      ) : (
                        <View
                          className="flex-1 items-center justify-center"
                          style={{ backgroundColor: `${colors.accent}20` }}
                        >
                          <Camera size={32} color={colors.accent} />
                        </View>
                      )}
                      {/* Overlay */}
                      <View
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: 60,
                          backgroundColor: 'rgba(0,0,0,0.3)',
                        }}
                      />
                    </View>

                    {/* Content */}
                    <View className="p-4">
                      <View className="flex-row items-start justify-between">
                        <View className="flex-1">
                          <Text className="font-bold text-lg" style={{ color: colors.text }}>
                            {event.title}
                          </Text>
                          <Text className="text-sm mt-1" style={{ color: colors.muted }}>
                            {formatDate(event.createdAt)}
                            {event.endedAt && ` • ${formatDuration(event.createdAt, event.endedAt)}`}
                          </Text>
                        </View>
                        <ChevronRight size={20} color={colors.muted} />
                      </View>

                      {/* Stats */}
                      <View className="flex-row items-center mt-4" style={{ gap: 16 }}>
                        <View className="flex-row items-center">
                          <Camera size={16} color={colors.muted} />
                          <Text className="ml-2" style={{ color: colors.muted }}>
                            {event.posts.length} photos
                          </Text>
                        </View>
                        <View className="flex-row items-center">
                          <Users size={16} color={colors.muted} />
                          <Text className="ml-2" style={{ color: colors.muted }}>
                            {event.participants.length} people
                          </Text>
                        </View>
                      </View>

                      {/* Participants preview */}
                      <View className="flex-row items-center mt-4">
                        {event.participants.slice(0, 5).map((participant, index) => (
                          <Image
                            key={participant.id}
                            source={{ uri: participant.avatarUrl }}
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 16,
                              marginLeft: index > 0 ? -10 : 0,
                              borderWidth: 2,
                              borderColor: colors.card,
                            }}
                            contentFit="cover"
                          />
                        ))}
                        {event.participants.length > 5 && (
                          <View
                            className="w-8 h-8 rounded-full items-center justify-center -ml-2.5"
                            style={{ backgroundColor: colors.bg, borderWidth: 2, borderColor: colors.card }}
                          >
                            <Text className="text-xs font-medium" style={{ color: colors.muted }}>
                              +{event.participants.length - 5}
                            </Text>
                          </View>
                        )}
                      </View>

                      {/* Roles preview */}
                      {event.roles && event.roles.length > 0 && (
                        <View className="flex-row flex-wrap mt-4" style={{ gap: 8 }}>
                          {event.roles.slice(0, 3).map((role) => (
                            <View
                              key={`${role.userId}-${role.role}`}
                              className="flex-row items-center px-3 py-1 rounded-full"
                              style={{ backgroundColor: colors.bg }}
                            >
                              <Text className="mr-1">{role.roleEmoji}</Text>
                              <Text className="text-xs" style={{ color: colors.muted }}>
                                {role.user.displayName.split(' ')[0]}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
