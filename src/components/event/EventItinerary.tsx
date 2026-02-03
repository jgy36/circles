import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  Plus,
  X,
  Clock,
  MapPin,
  Check,
  ChevronRight,
  Send,
  History,
} from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore, CircleEvent, ItineraryItem } from '@/lib/store';
import { usePremiumFeature } from '@/components/PaywallModal';

type EventItineraryProps = {
  event: CircleEvent;
};

export function EventItinerary({ event }: EventItineraryProps) {
  const { colors } = useTheme();
  const scrollViewRef = useRef<ScrollView>(null);
  const currentUser = useAppStore((s) => s.currentUser);
  const addItineraryItem = useAppStore((s) => s.addItineraryItem);
  const updateItineraryItem = useAppStore((s) => s.updateItineraryItem);
  const deleteItineraryItem = useAppStore((s) => s.deleteItineraryItem);
  const sendEventMessage = useAppStore((s) => s.sendEventMessage);

  const { checkPremium, PaywallComponent } = usePremiumFeature();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemTime, setNewItemTime] = useState('');
  const [newItemLocation, setNewItemLocation] = useState('');
  const [messageText, setMessageText] = useState('');
  const [activeTab, setActiveTab] = useState<'itinerary' | 'chat'>('itinerary');

  const isCreator = event.creatorId === currentUser?.id;

  // Sort itinerary items by scheduled time
  const sortedItinerary = [...event.itinerary].sort(
    (a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime()
  );

  // Find active item (current time is past scheduled time but not done)
  const activeItem = sortedItinerary.find((item) => {
    const now = new Date();
    const scheduled = new Date(item.scheduledTime);
    return scheduled <= now && item.status !== 'done';
  });

  const handleAddItem = () => {
    if (!newItemTitle.trim()) return;

    // Parse time (simple HH:MM format)
    const timeParts = newItemTime.split(':');
    const scheduledTime = new Date();
    if (timeParts.length === 2) {
      scheduledTime.setHours(parseInt(timeParts[0], 10), parseInt(timeParts[1], 10), 0, 0);
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addItineraryItem(
      event.id,
      newItemTitle.trim(),
      scheduledTime,
      newItemLocation.trim() || undefined
    );

    setNewItemTitle('');
    setNewItemTime('');
    setNewItemLocation('');
    setShowAddModal(false);
  };

  const handleToggleStatus = (item: ItineraryItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newStatus = item.status === 'done' ? 'upcoming' : 'done';
    updateItineraryItem(event.id, item.id, { status: newStatus });
  };

  const handleDeleteItem = (itemId: string) => {
    if (!isCreator) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    deleteItineraryItem(event.id, itemId);
  };

  const handleViewEditHistory = () => {
    if (!checkPremium('Edit History', 'See who changed the itinerary and when')) {
      return;
    }
    // Would show edit history modal
  };

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendEventMessage(event.id, messageText.trim());
    setMessageText('');
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <View className="flex-1">
      {/* Sub-tabs */}
      <View className="flex-row px-4 pt-3 pb-2" style={{ gap: 8 }}>
        <Pressable
          onPress={() => setActiveTab('itinerary')}
          className="flex-1 py-2 rounded-lg items-center"
          style={{
            backgroundColor: activeTab === 'itinerary' ? colors.card : 'transparent',
            borderWidth: 1,
            borderColor: activeTab === 'itinerary' ? colors.border : 'transparent',
          }}
        >
          <Text
            className="font-medium"
            style={{ color: activeTab === 'itinerary' ? colors.text : colors.muted }}
          >
            Itinerary
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab('chat')}
          className="flex-1 py-2 rounded-lg items-center"
          style={{
            backgroundColor: activeTab === 'chat' ? colors.card : 'transparent',
            borderWidth: 1,
            borderColor: activeTab === 'chat' ? colors.border : 'transparent',
          }}
        >
          <Text
            className="font-medium"
            style={{ color: activeTab === 'chat' ? colors.text : colors.muted }}
          >
            Chat
          </Text>
          {event.messages.length > 0 && (
            <View
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full items-center justify-center"
              style={{ backgroundColor: colors.accent }}
            >
              <Text className="text-white text-xs">{event.messages.length}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {activeTab === 'itinerary' ? (
        <View className="flex-1">
          <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
            {/* Active Item Banner */}
            {activeItem && (
              <View
                className="rounded-2xl p-4 mb-4 mt-2"
                style={{ backgroundColor: `${colors.accent}20` }}
              >
                <View className="flex-row items-center">
                  <View
                    className="w-3 h-3 rounded-full mr-3"
                    style={{ backgroundColor: '#4ADE80' }}
                  />
                  <Text className="font-semibold" style={{ color: colors.accent }}>
                    NOW
                  </Text>
                </View>
                <Text className="text-xl font-bold mt-2" style={{ color: colors.text }}>
                  {activeItem.title}
                </Text>
                {activeItem.location && (
                  <View className="flex-row items-center mt-2">
                    <MapPin size={14} color={colors.muted} />
                    <Text className="ml-1" style={{ color: colors.muted }}>
                      {activeItem.location}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Itinerary List */}
            {sortedItinerary.length === 0 ? (
              <View className="items-center justify-center py-12">
                <Clock size={48} color={colors.muted} />
                <Text className="text-lg font-medium mt-4" style={{ color: colors.text }}>
                  No plans yet
                </Text>
                <Text className="text-center mt-2" style={{ color: colors.muted }}>
                  Add items to your event itinerary
                </Text>
              </View>
            ) : (
              <View className="pb-4">
                {sortedItinerary.map((item, index) => {
                  const isActive = item.id === activeItem?.id;
                  const isDone = item.status === 'done';

                  return (
                    <Pressable
                      key={item.id}
                      onLongPress={() => handleDeleteItem(item.id)}
                      className="flex-row items-start mb-3"
                    >
                      {/* Time column */}
                      <View className="w-16 pt-1">
                        <Text
                          className="text-sm font-medium"
                          style={{ color: isDone ? colors.muted : colors.text }}
                        >
                          {formatTime(item.scheduledTime)}
                        </Text>
                      </View>

                      {/* Timeline dot and line */}
                      <View className="items-center mr-3">
                        <Pressable
                          onPress={() => handleToggleStatus(item)}
                          className="w-6 h-6 rounded-full items-center justify-center"
                          style={{
                            backgroundColor: isDone
                              ? '#4ADE80'
                              : isActive
                                ? colors.accent
                                : colors.border,
                          }}
                        >
                          {isDone && <Check size={14} color="#fff" />}
                        </Pressable>
                        {index < sortedItinerary.length - 1 && (
                          <View
                            className="w-0.5 flex-1 min-h-8"
                            style={{ backgroundColor: colors.border }}
                          />
                        )}
                      </View>

                      {/* Content */}
                      <View
                        className="flex-1 rounded-xl p-3"
                        style={{
                          backgroundColor: isActive ? `${colors.accent}10` : colors.card,
                          opacity: isDone ? 0.6 : 1,
                        }}
                      >
                        <Text
                          className="font-semibold"
                          style={{
                            color: colors.text,
                            textDecorationLine: isDone ? 'line-through' : 'none',
                          }}
                        >
                          {item.title}
                        </Text>
                        {item.location && (
                          <View className="flex-row items-center mt-1">
                            <MapPin size={12} color={colors.muted} />
                            <Text className="text-sm ml-1" style={{ color: colors.muted }}>
                              {item.location}
                            </Text>
                          </View>
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Edit History Button (Premium) */}
            {sortedItinerary.length > 0 && (
              <Pressable
                onPress={handleViewEditHistory}
                className="flex-row items-center justify-center py-3 mb-4"
              >
                <History size={16} color={colors.muted} />
                <Text className="ml-2" style={{ color: colors.muted }}>
                  View edit history
                </Text>
                <ChevronRight size={16} color={colors.muted} />
              </Pressable>
            )}

            <View className="h-24" />
          </ScrollView>

          {/* Add Button */}
          {event.status === 'active' && (
            <View className="absolute bottom-6 right-4">
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowAddModal(true);
                }}
                className="w-14 h-14 rounded-full items-center justify-center"
                style={{ backgroundColor: colors.accent }}
              >
                <Plus size={28} color="#fff" />
              </Pressable>
            </View>
          )}
        </View>
      ) : (
        /* Chat Tab */
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
          keyboardVerticalOffset={120}
        >
          <ScrollView
            ref={scrollViewRef}
            className="flex-1 px-4"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            {event.messages.length === 0 ? (
              <View className="items-center justify-center py-12">
                <Text style={{ color: colors.muted }}>No messages yet</Text>
              </View>
            ) : (
              <View className="py-4">
                {event.messages.map((message) => {
                  const isMe = message.senderId === currentUser?.id;
                  return (
                    <View
                      key={message.id}
                      className={`flex-row mb-3 ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMe && (
                        <Image
                          source={{ uri: message.sender.avatarUrl }}
                          style={{ width: 32, height: 32, borderRadius: 16, marginRight: 8 }}
                          contentFit="cover"
                        />
                      )}
                      <View
                        className="rounded-2xl px-4 py-2 max-w-[75%]"
                        style={{
                          backgroundColor: isMe ? colors.accent : colors.card,
                        }}
                      >
                        {!isMe && (
                          <Text
                            className="text-xs font-medium mb-1"
                            style={{ color: colors.muted }}
                          >
                            {message.sender.displayName}
                          </Text>
                        )}
                        <Text style={{ color: isMe ? '#fff' : colors.text }}>
                          {message.text}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>

          {/* Message Input */}
          {event.status === 'active' && (
            <SafeAreaView edges={['bottom']}>
              <View
                className="flex-row items-center px-4 py-3 border-t"
                style={{ borderColor: colors.border }}
              >
                <TextInput
                  className="flex-1 rounded-full px-4 py-2 mr-3"
                  style={{
                    backgroundColor: colors.card,
                    color: colors.text,
                  }}
                  placeholder="Message..."
                  placeholderTextColor={colors.muted}
                  value={messageText}
                  onChangeText={setMessageText}
                />
                <Pressable
                  onPress={handleSendMessage}
                  disabled={!messageText.trim()}
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{
                    backgroundColor: messageText.trim() ? colors.accent : colors.border,
                  }}
                >
                  <Send size={18} color="#fff" />
                </Pressable>
              </View>
            </SafeAreaView>
          )}
        </KeyboardAvoidingView>
      )}

      {/* Add Item Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
        >
          <Pressable
            className="flex-1"
            onPress={() => setShowAddModal(false)}
          />
          <Pressable
            className="rounded-t-3xl p-4"
            style={{ backgroundColor: colors.card }}
            onPress={(e) => e.stopPropagation()}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold" style={{ color: colors.text }}>
                Add to Itinerary
              </Text>
              <Pressable onPress={() => setShowAddModal(false)}>
                <X size={24} color={colors.muted} />
              </Pressable>
            </View>

            <TextInput
              className="rounded-xl px-4 py-3 mb-3"
              style={{
                backgroundColor: colors.bg,
                color: colors.text,
                borderWidth: 1,
                borderColor: colors.border,
              }}
              placeholder="What's happening? (e.g. Dinner, Bar, After party)"
              placeholderTextColor={colors.muted}
              value={newItemTitle}
              onChangeText={setNewItemTitle}
              autoFocus
            />

            <View className="flex-row mb-3" style={{ gap: 12 }}>
              <View className="flex-1">
                <Text className="text-sm mb-1" style={{ color: colors.muted }}>
                  Time
                </Text>
                <TextInput
                  className="rounded-xl px-4 py-3"
                  style={{
                    backgroundColor: colors.bg,
                    color: colors.text,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                  placeholder="e.g. 19:00"
                  placeholderTextColor={colors.muted}
                  value={newItemTime}
                  onChangeText={setNewItemTime}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm mb-1" style={{ color: colors.muted }}>
                  Location (optional)
                </Text>
                <TextInput
                  className="rounded-xl px-4 py-3"
                  style={{
                    backgroundColor: colors.bg,
                    color: colors.text,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                  placeholder="Where?"
                  placeholderTextColor={colors.muted}
                  value={newItemLocation}
                  onChangeText={setNewItemLocation}
                />
              </View>
            </View>

            <Pressable
              onPress={handleAddItem}
              disabled={!newItemTitle.trim()}
              className="rounded-xl py-4 items-center"
              style={{
                backgroundColor: newItemTitle.trim() ? colors.accent : colors.border,
              }}
            >
              <Text className="font-semibold text-white">Add to Plan</Text>
            </Pressable>

            <SafeAreaView edges={['bottom']} />
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      <PaywallComponent />
    </View>
  );
}
