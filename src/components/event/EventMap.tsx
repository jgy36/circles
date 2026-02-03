import React, { useState, useRef } from 'react';
import { View, Text, Pressable, TextInput, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Haptics from 'expo-haptics';
import { MapPin, Navigation, Plus, X } from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore, CircleEvent } from '@/lib/store';

type EventMapProps = {
  event: CircleEvent;
};

export function EventMap({ event }: EventMapProps) {
  const { colors } = useTheme();
  const mapRef = useRef<MapView>(null);
  const currentUser = useAppStore((s) => s.currentUser);
  const addEventPin = useAppStore((s) => s.addEventPin);
  const removeEventPin = useAppStore((s) => s.removeEventPin);

  const [showAddPinModal, setShowAddPinModal] = useState(false);
  const [pinLabel, setPinLabel] = useState('');
  const [pinType, setPinType] = useState<'location' | 'ontheway'>('location');
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Get participants with locations
  const participantsWithLocation = event.participants.filter(
    (p) => p.locationSharingEnabled && p.lastLocation
  );

  // Calculate initial region based on participants
  const getInitialRegion = () => {
    if (participantsWithLocation.length > 0) {
      const firstUser = participantsWithLocation[0];
      return {
        latitude: firstUser.lastLocation?.latitude ?? 37.7749,
        longitude: firstUser.lastLocation?.longitude ?? -122.4194,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }
    return {
      latitude: 37.7749,
      longitude: -122.4194,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };
  };

  const handleMapLongPress = (e: { nativeEvent: { coordinate: { latitude: number; longitude: number } } }) => {
    if (event.status !== 'active') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedLocation({
      lat: e.nativeEvent.coordinate.latitude,
      lng: e.nativeEvent.coordinate.longitude,
    });
    setShowAddPinModal(true);
  };

  const handleAddPin = () => {
    if (!selectedLocation || !pinLabel.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addEventPin(event.id, selectedLocation.lat, selectedLocation.lng, pinLabel.trim(), pinType);
    setShowAddPinModal(false);
    setPinLabel('');
    setPinType('location');
    setSelectedLocation(null);
  };

  const handleRemovePin = (pinId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    removeEventPin(event.id, pinId);
  };

  return (
    <View className="flex-1">
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_DEFAULT}
        initialRegion={getInitialRegion()}
        showsUserLocation={false}
        userInterfaceStyle="dark"
        onLongPress={handleMapLongPress}
      >
        {/* Current User Pin */}
        {currentUser?.locationSharingEnabled && currentUser?.lastLocation && (
          <Marker
            coordinate={{
              latitude: currentUser.lastLocation.latitude,
              longitude: currentUser.lastLocation.longitude,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View className="items-center">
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
                style={{ backgroundColor: '#4ADE80' }}
              >
                <Navigation size={10} color="#fff" />
                <Text className="text-white text-xs font-semibold ml-1">You</Text>
              </View>
            </View>
          </Marker>
        )}

        {/* Other Participants */}
        {participantsWithLocation
          .filter((p) => p.id !== currentUser?.id)
          .map((participant) =>
            participant.lastLocation ? (
              <Marker
                key={participant.id}
                coordinate={{
                  latitude: participant.lastLocation.latitude,
                  longitude: participant.lastLocation.longitude,
                }}
              >
                <View className="items-center">
                  <View className="rounded-full p-1" style={{ backgroundColor: colors.accent }}>
                    <Image
                      source={{ uri: participant.avatarUrl }}
                      style={{ width: 40, height: 40, borderRadius: 20 }}
                      contentFit="cover"
                    />
                  </View>
                  <View
                    className="px-2 py-1 rounded-lg mt-1"
                    style={{ backgroundColor: colors.accent }}
                  >
                    <Text className="text-white text-xs font-semibold">
                      {participant.displayName.split(' ')[0]}
                    </Text>
                  </View>
                </View>
              </Marker>
            ) : null
          )}

        {/* Event Pins */}
        {event.pins.map((pin) => (
          <Marker
            key={pin.id}
            coordinate={{
              latitude: pin.latitude,
              longitude: pin.longitude,
            }}
            onPress={() => {
              if (pin.userId === currentUser?.id) {
                handleRemovePin(pin.id);
              }
            }}
          >
            <View className="items-center">
              <View
                className="rounded-xl px-3 py-2"
                style={{
                  backgroundColor: pin.type === 'ontheway' ? '#F59E0B' : colors.accent,
                }}
              >
                <Text className="text-white text-xs font-semibold">{pin.label}</Text>
              </View>
              <View
                style={{
                  width: 0,
                  height: 0,
                  borderLeftWidth: 8,
                  borderRightWidth: 8,
                  borderTopWidth: 8,
                  borderLeftColor: 'transparent',
                  borderRightColor: 'transparent',
                  borderTopColor: pin.type === 'ontheway' ? '#F59E0B' : colors.accent,
                }}
              />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Info Overlay */}
      <View
        className="absolute top-4 left-4 right-4 rounded-2xl px-4 py-3"
        style={{ backgroundColor: `${colors.card}E6` }}
      >
        <View className="flex-row items-center">
          <MapPin size={18} color={colors.accent} />
          <Text className="font-medium ml-2" style={{ color: colors.text }}>
            {participantsWithLocation.length} people sharing location
          </Text>
        </View>
        {event.status === 'active' && (
          <Text className="text-xs mt-1" style={{ color: colors.muted }}>
            Long press to drop a pin
          </Text>
        )}
      </View>

      {/* Add Pin Modal */}
      <Modal visible={showAddPinModal} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
        >
          <Pressable
            className="flex-1"
            onPress={() => setShowAddPinModal(false)}
          />
          <Pressable
            className="rounded-t-3xl p-4"
            style={{ backgroundColor: colors.card }}
            onPress={(e) => e.stopPropagation()}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold" style={{ color: colors.text }}>
                Drop a Pin
              </Text>
              <Pressable onPress={() => setShowAddPinModal(false)}>
                <X size={24} color={colors.muted} />
              </Pressable>
            </View>

            {/* Pin Type Selection */}
            <View className="flex-row mb-4" style={{ gap: 12 }}>
              <Pressable
                onPress={() => setPinType('location')}
                className="flex-1 py-3 rounded-xl items-center"
                style={{
                  backgroundColor: pinType === 'location' ? colors.accent : colors.bg,
                  borderWidth: 1,
                  borderColor: pinType === 'location' ? colors.accent : colors.border,
                }}
              >
                <MapPin size={20} color={pinType === 'location' ? '#fff' : colors.muted} />
                <Text
                  className="mt-1 text-sm"
                  style={{ color: pinType === 'location' ? '#fff' : colors.muted }}
                >
                  Location
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setPinType('ontheway')}
                className="flex-1 py-3 rounded-xl items-center"
                style={{
                  backgroundColor: pinType === 'ontheway' ? '#F59E0B' : colors.bg,
                  borderWidth: 1,
                  borderColor: pinType === 'ontheway' ? '#F59E0B' : colors.border,
                }}
              >
                <Navigation size={20} color={pinType === 'ontheway' ? '#fff' : colors.muted} />
                <Text
                  className="mt-1 text-sm"
                  style={{ color: pinType === 'ontheway' ? '#fff' : colors.muted }}
                >
                  On the way
                </Text>
              </Pressable>
            </View>

            {/* Label Input */}
            <TextInput
              className="rounded-xl px-4 py-3 mb-4"
              style={{
                backgroundColor: colors.bg,
                color: colors.text,
                borderWidth: 1,
                borderColor: colors.border,
              }}
              placeholder="e.g. We're here!, Bar stop, Meeting point"
              placeholderTextColor={colors.muted}
              value={pinLabel}
              onChangeText={setPinLabel}
            />

            <Pressable
              onPress={handleAddPin}
              disabled={!pinLabel.trim()}
              className="rounded-xl py-4 items-center"
              style={{
                backgroundColor: pinLabel.trim() ? colors.accent : colors.border,
              }}
            >
              <Text className="font-semibold text-white">Drop Pin</Text>
            </Pressable>

            <SafeAreaView edges={['bottom']} />
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
