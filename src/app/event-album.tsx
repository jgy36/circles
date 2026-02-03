import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, Dimensions, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  Download,
  X,
  Heart,
  ChevronLeft,
  ChevronRight,
  Lock,
  Filter,
} from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore, EventPost } from '@/lib/store';
import { usePremiumFeature } from '@/components/PaywallModal';

const { width, height } = Dimensions.get('window');
const GRID_GAP = 2;
const GRID_COLUMNS = 3;
const IMAGE_SIZE = (width - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

const FREE_PHOTO_LIMIT = 20;

export default function EventAlbumScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();

  const events = useAppStore((s) => s.events);
  const { isPremium, checkPremium, PaywallComponent } = usePremiumFeature();

  const event = useMemo(() => events.find((e) => e.id === eventId), [events, eventId]);

  const [selectedPhoto, setSelectedPhoto] = useState<EventPost | null>(null);
  const [filterUserId, setFilterUserId] = useState<string | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const photos = useMemo(() => {
    if (!event) return [];
    let filtered = [...event.posts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (filterUserId) {
      filtered = filtered.filter((p) => p.userId === filterUserId);
    }

    return filtered;
  }, [event, filterUserId]);

  // For free users, limit visible photos
  const visiblePhotos = isPremium ? photos : photos.slice(0, FREE_PHOTO_LIMIT);
  const hiddenCount = isPremium ? 0 : Math.max(0, photos.length - FREE_PHOTO_LIMIT);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handlePhotoPress = (photo: EventPost, index: number) => {
    if (!isPremium && index >= FREE_PHOTO_LIMIT) {
      checkPremium('Unlimited Photos', 'Access all photos in your event albums');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedPhoto(photo);
  };

  const handleDownload = () => {
    if (!checkPremium('HD Downloads', 'Download photos in full quality')) {
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // Would download photo
  };

  const handleNextPhoto = () => {
    if (!selectedPhoto) return;
    const currentIndex = photos.findIndex((p) => p.id === selectedPhoto.id);
    if (currentIndex < photos.length - 1) {
      const nextIndex = currentIndex + 1;
      if (!isPremium && nextIndex >= FREE_PHOTO_LIMIT) {
        checkPremium('Unlimited Photos', 'Access all photos in your event albums');
        return;
      }
      setSelectedPhoto(photos[nextIndex]);
    }
  };

  const handlePrevPhoto = () => {
    if (!selectedPhoto) return;
    const currentIndex = photos.findIndex((p) => p.id === selectedPhoto.id);
    if (currentIndex > 0) {
      setSelectedPhoto(photos[currentIndex - 1]);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (!event) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>Event not found</Text>
      </View>
    );
  }

  const uniquePosters = Array.from(
    new Map(photos.map((p) => [p.userId, p.user])).values()
  );

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center justify-between px-4 py-3 border-b"
          style={{ borderColor: colors.border }}
        >
          <View className="flex-row items-center flex-1">
            <Pressable onPress={handleBack} className="mr-4">
              <ArrowLeft size={24} color={colors.text} />
            </Pressable>
            <View className="flex-1">
              <Text className="font-semibold text-lg" style={{ color: colors.text }}>
                Event Album
              </Text>
              <Text className="text-sm" style={{ color: colors.muted }}>
                {photos.length} photos & videos
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowFilterModal(true);
            }}
            className="p-2"
          >
            <Filter size={22} color={filterUserId ? colors.accent : colors.text} />
          </Pressable>
        </View>

        {/* Filter indicator */}
        {filterUserId && (
          <Pressable
            onPress={() => setFilterUserId(null)}
            className="flex-row items-center justify-between mx-4 mt-3 px-4 py-2 rounded-xl"
            style={{ backgroundColor: `${colors.accent}20` }}
          >
            <Text style={{ color: colors.accent }}>
              Filtered by{' '}
              {uniquePosters.find((u) => u.id === filterUserId)?.displayName || 'User'}
            </Text>
            <X size={18} color={colors.accent} />
          </Pressable>
        )}

        {/* Photo Grid */}
        <FlashList
          data={visiblePhotos}
          numColumns={3}
          estimatedItemSize={IMAGE_SIZE}
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => handlePhotoPress(item, index)}
              style={{
                width: IMAGE_SIZE,
                height: IMAGE_SIZE,
                marginRight: (index + 1) % GRID_COLUMNS === 0 ? 0 : GRID_GAP,
                marginBottom: GRID_GAP,
              }}
            >
              <Image
                source={{ uri: item.mediaUrl }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
              />
              {item.reactions.length > 0 && (
                <View
                  className="absolute bottom-1 right-1 flex-row items-center px-1.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
                >
                  <Heart size={10} color="#EF4444" fill="#EF4444" />
                  <Text className="text-white text-xs ml-0.5">{item.reactions.length}</Text>
                </View>
              )}
            </Pressable>
          )}
          ListFooterComponent={
            hiddenCount > 0 ? (
              <Pressable
                onPress={() =>
                  checkPremium('Unlimited Photos', 'Access all photos in your event albums')
                }
                className="items-center py-8"
              >
                <View
                  className="w-16 h-16 rounded-full items-center justify-center mb-3"
                  style={{ backgroundColor: colors.card }}
                >
                  <Lock size={28} color={colors.muted} />
                </View>
                <Text className="font-medium" style={{ color: colors.text }}>
                  +{hiddenCount} more photos
                </Text>
                <Text className="text-sm mt-1" style={{ color: colors.muted }}>
                  Unlock Premium for unlimited access
                </Text>
              </Pressable>
            ) : (
              <View className="h-8" />
            )
          }
        />
      </SafeAreaView>

      {/* Photo Viewer Modal */}
      <Modal visible={!!selectedPhoto} transparent animationType="fade">
        <View className="flex-1 bg-black">
          <SafeAreaView edges={['top', 'bottom']} className="flex-1">
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 py-3">
              <Pressable onPress={() => setSelectedPhoto(null)}>
                <X size={24} color="#fff" />
              </Pressable>

              <View className="items-center">
                {selectedPhoto && (
                  <>
                    <Text className="text-white font-medium">
                      {selectedPhoto.user.displayName}
                    </Text>
                    <Text className="text-white/60 text-sm">
                      {formatDate(selectedPhoto.createdAt)}
                    </Text>
                  </>
                )}
              </View>

              <Pressable onPress={handleDownload}>
                <Download size={24} color="#fff" />
              </Pressable>
            </View>

            {/* Image */}
            <View className="flex-1 justify-center">
              {selectedPhoto && (
                <Image
                  source={{ uri: selectedPhoto.mediaUrl }}
                  style={{ width, height: width }}
                  contentFit="contain"
                />
              )}
            </View>

            {/* Navigation */}
            <View className="flex-row items-center justify-between px-4 py-4">
              <Pressable
                onPress={handlePrevPhoto}
                className="w-12 h-12 rounded-full items-center justify-center"
                style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
              >
                <ChevronLeft size={24} color="#fff" />
              </Pressable>

              {selectedPhoto && (
                <View className="flex-row items-center">
                  <Heart
                    size={20}
                    color="#EF4444"
                    fill={selectedPhoto.reactions.length > 0 ? '#EF4444' : 'transparent'}
                  />
                  <Text className="text-white ml-2">{selectedPhoto.reactions.length}</Text>
                </View>
              )}

              <Pressable
                onPress={handleNextPhoto}
                className="w-12 h-12 rounded-full items-center justify-center"
                style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
              >
                <ChevronRight size={24} color="#fff" />
              </Pressable>
            </View>
          </SafeAreaView>
        </View>
      </Modal>

      {/* Filter Modal */}
      <Modal visible={showFilterModal} transparent animationType="slide">
        <Pressable
          className="flex-1 justify-end"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onPress={() => setShowFilterModal(false)}
        >
          <Pressable
            className="rounded-t-3xl p-4"
            style={{ backgroundColor: colors.card }}
            onPress={(e) => e.stopPropagation()}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold" style={{ color: colors.text }}>
                Filter by Person
              </Text>
              <Pressable onPress={() => setShowFilterModal(false)}>
                <X size={24} color={colors.muted} />
              </Pressable>
            </View>

            {/* All option */}
            <Pressable
              onPress={() => {
                setFilterUserId(null);
                setShowFilterModal(false);
              }}
              className="flex-row items-center py-3 border-b"
              style={{ borderColor: colors.border }}
            >
              <View
                className="w-10 h-10 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: colors.bg }}
              >
                <Text>📷</Text>
              </View>
              <Text className="flex-1 font-medium" style={{ color: colors.text }}>
                All Photos
              </Text>
              {!filterUserId && (
                <View
                  className="w-6 h-6 rounded-full items-center justify-center"
                  style={{ backgroundColor: colors.accent }}
                >
                  <Text className="text-white text-xs">✓</Text>
                </View>
              )}
            </Pressable>

            {/* Users */}
            {uniquePosters.map((user) => {
              const userPhotoCount = photos.filter((p) => p.userId === user.id).length;
              return (
                <Pressable
                  key={user.id}
                  onPress={() => {
                    setFilterUserId(user.id);
                    setShowFilterModal(false);
                  }}
                  className="flex-row items-center py-3 border-b"
                  style={{ borderColor: colors.border }}
                >
                  <Image
                    source={{ uri: user.avatarUrl }}
                    style={{ width: 40, height: 40, borderRadius: 20, marginRight: 12 }}
                    contentFit="cover"
                  />
                  <View className="flex-1">
                    <Text className="font-medium" style={{ color: colors.text }}>
                      {user.displayName}
                    </Text>
                    <Text className="text-sm" style={{ color: colors.muted }}>
                      {userPhotoCount} photos
                    </Text>
                  </View>
                  {filterUserId === user.id && (
                    <View
                      className="w-6 h-6 rounded-full items-center justify-center"
                      style={{ backgroundColor: colors.accent }}
                    >
                      <Text className="text-white text-xs">✓</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}

            <View className="h-8" />
          </Pressable>
        </Pressable>
      </Modal>

      <PaywallComponent />
    </View>
  );
}
