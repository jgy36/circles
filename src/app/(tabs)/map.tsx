import React, { useState, useRef, useMemo, useEffect } from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import * as Haptics from 'expo-haptics';
import { MapPin, MessageCircle, Zap, X, Navigation } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';
import { getTimeAgo } from '@/lib/mock-data';

export default function MapScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { focusUserId } = useLocalSearchParams<{ focusUserId?: string }>();
  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);

  const circles = useAppStore((s) => s.circles);
  const currentUser = useAppStore((s) => s.currentUser);

  const [selectedUser, setSelectedUser] = useState<(typeof circles)[0]['members'][0] | null>(null);

  // Get all unique users with location from all circles
  const usersWithLocation = useMemo(() => {
    const userMap = new Map<string, (typeof circles)[0]['members'][0]>();

    circles.forEach((circle) => {
      circle.members.forEach((member) => {
        if (
          member.locationSharingEnabled &&
          member.lastLocation &&
          member.id !== currentUser?.id
        ) {
          userMap.set(member.id, member);
        }
      });
    });

    return Array.from(userMap.values());
  }, [circles, currentUser?.id]);

  // Auto-zoom to focused user when coming from "See on Map"
  useEffect(() => {
    if (focusUserId && usersWithLocation.length > 0) {
      const focusedUser = usersWithLocation.find((u) => u.id === focusUserId);
      if (focusedUser?.lastLocation) {
        // Small delay to ensure map is ready
        setTimeout(() => {
          mapRef.current?.animateToRegion(
            {
              latitude: focusedUser.lastLocation!.latitude,
              longitude: focusedUser.lastLocation!.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            },
            500
          );
          setSelectedUser(focusedUser);
          bottomSheetRef.current?.snapToIndex(0);
        }, 300);
      }
    }
  }, [focusUserId, usersWithLocation]);

  const handleMarkerPress = (user: (typeof circles)[0]['members'][0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedUser(user);
    bottomSheetRef.current?.snapToIndex(0);

    if (user.lastLocation) {
      mapRef.current?.animateToRegion(
        {
          latitude: user.lastLocation.latitude,
          longitude: user.lastLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500
      );
    }
  };

  const handleCloseSheet = () => {
    setSelectedUser(null);
    bottomSheetRef.current?.close();
  };

  const handleMessage = () => {
    if (selectedUser) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      router.push(`/chat?type=dm&userId=${selectedUser.id}`);
    }
  };

  const handleViewProfile = () => {
    if (selectedUser) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      router.push(`/user-profile?userId=${selectedUser.id}`);
    }
  };

  // Initial region (SF)
  const initialRegion = {
    latitude: currentUser?.lastLocation?.latitude ?? 37.7749,
    longitude: currentUser?.lastLocation?.longitude ?? -122.4194,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <View className="flex-1" style={{ backgroundColor: colors.bg }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_DEFAULT}
        initialRegion={initialRegion}
        showsUserLocation={false}
        showsMyLocationButton
        userInterfaceStyle="dark"
      >
        {/* Current User's Pin */}
        {currentUser?.locationSharingEnabled && currentUser?.lastLocation && (
          <Marker
            coordinate={{
              latitude: currentUser.lastLocation.latitude,
              longitude: currentUser.lastLocation.longitude,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View className="items-center">
              {/* Pulsing ring effect */}
              <View
                style={{
                  position: 'absolute',
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: '#4ADE8040',
                  top: -6,
                }}
              />
              <View
                style={{
                  borderWidth: 3,
                  borderColor: '#4ADE80',
                  borderRadius: 24,
                  padding: 2,
                  backgroundColor: colors.bg,
                }}
              >
                <Image
                  source={{ uri: currentUser.avatarUrl }}
                  style={{ width: 40, height: 40, borderRadius: 20 }}
                  contentFit="cover"
                />
              </View>
              <View
                className="px-2 py-1 rounded-lg mt-1 flex-row items-center"
                style={{
                  backgroundColor: '#4ADE80',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                  elevation: 4,
                }}
              >
                <Navigation size={10} color="#fff" />
                <Text className="text-white text-xs font-semibold ml-1">You</Text>
              </View>
            </View>
          </Marker>
        )}

        {/* Other Users' Pins */}
        {usersWithLocation.map((user) =>
          user.lastLocation ? (
            <Marker
              key={user.id}
              coordinate={{
                latitude: user.lastLocation.latitude,
                longitude: user.lastLocation.longitude,
              }}
              onPress={() => handleMarkerPress(user)}
            >
              <View className="items-center">
                <View className="rounded-full p-1" style={{ backgroundColor: colors.accent }}>
                  <Image
                    source={{ uri: user.avatarUrl }}
                    style={{ width: 40, height: 40, borderRadius: 20 }}
                    contentFit="cover"
                  />
                </View>
                <View
                  className="px-2 py-1 rounded-lg mt-1"
                  style={{
                    backgroundColor: colors.accent,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.3,
                    shadowRadius: 4,
                    elevation: 4,
                  }}
                >
                  <Text className="text-white text-xs font-semibold">
                    {user.displayName.split(' ')[0]}
                  </Text>
                </View>
              </View>
            </Marker>
          ) : null
        )}
      </MapView>

      {/* Header overlay */}
      <SafeAreaView
        edges={['top']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
      >
        <View className="px-4 py-3">
          <View className="rounded-2xl px-4 py-3 flex-row items-center" style={{ backgroundColor: `${colors.card}E6` }}>
            <MapPin size={20} color={colors.accent} />
            <Text style={{ color: colors.text }} className="font-semibold ml-2">
              {usersWithLocation.length} friends nearby
            </Text>
          </View>
        </View>
      </SafeAreaView>

      {/* User Detail Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={['30%']}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: colors.card }}
        handleIndicatorStyle={{ backgroundColor: colors.muted }}
        onClose={() => setSelectedUser(null)}
      >
        <BottomSheetView className="flex-1 px-6">
          {selectedUser && (
            <>
              <View className="flex-row items-center mb-4">
                <Image
                  source={{ uri: selectedUser.avatarUrl }}
                  style={{ width: 56, height: 56, borderRadius: 28 }}
                  contentFit="cover"
                />
                <View className="ml-4 flex-1">
                  <Text style={{ color: colors.text }} className="text-xl font-bold">
                    {selectedUser.displayName}
                  </Text>
                  <Text style={{ color: colors.muted }}>
                    @{selectedUser.username}
                  </Text>
                </View>
                <Pressable onPress={handleCloseSheet}>
                  <X size={24} color={colors.muted} />
                </Pressable>
              </View>

              {/* Vibe Status */}
              {selectedUser.vibeStatus && (
                <View className="flex-row items-center rounded-xl px-4 py-3 mb-4" style={{ backgroundColor: colors.bg }}>
                  <Text className="text-2xl mr-3">
                    {selectedUser.vibeStatus.emoji}
                  </Text>
                  <View>
                    <Text style={{ color: colors.text }} className="font-medium">
                      {selectedUser.vibeStatus.text}
                    </Text>
                    <Text style={{ color: colors.muted }} className="text-sm">
                      {getTimeAgo(selectedUser.vibeStatus.updatedAt)}
                    </Text>
                  </View>
                </View>
              )}

              {/* Location info */}
              {selectedUser.lastLocation && (
                <Text style={{ color: colors.muted }} className="text-sm mb-4">
                  Last updated {getTimeAgo(selectedUser.lastLocation.updatedAt)}
                </Text>
              )}

              {/* Actions */}
              <View className="flex-row space-x-3 mb-6">
                <Pressable
                  onPress={handleMessage}
                  className="flex-1 rounded-xl py-3 flex-row items-center justify-center"
                  style={{ backgroundColor: colors.accent }}
                >
                  <MessageCircle size={20} color="#fff" />
                  <Text className="text-white font-semibold ml-2">Message</Text>
                </Pressable>
                <Pressable
                  onPress={handleViewProfile}
                  className="flex-1 border rounded-xl py-3 flex-row items-center justify-center"
                  style={{ backgroundColor: colors.bg, borderColor: colors.border }}
                >
                  <Zap size={20} color={colors.accent} />
                  <Text style={{ color: colors.accent }} className="font-semibold ml-2">
                    Profile
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}
