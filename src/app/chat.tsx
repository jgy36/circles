import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeOut, SlideInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Send, Info, Users, X } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { getTimeAgo, mockUsers, availableReactions } from '@/lib/mock-data';
import type { Message, Chat } from '@/lib/store';

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    type?: string;
    circleId?: string;
    crewId?: string;
    userId?: string;
  }>();

  const chats = useAppStore((s) => s.chats);
  const circles = useAppStore((s) => s.circles);
  const crews = useAppStore((s) => s.crews);
  const currentUser = useAppStore((s) => s.currentUser);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const markChatRead = useAppStore((s) => s.markChatRead);
  const addMessageReaction = useAppStore((s) => s.addMessageReaction);
  const removeMessageReaction = useAppStore((s) => s.removeMessageReaction);
  const getOrCreateDmChat = useAppStore((s) => s.getOrCreateDmChat);
  const createNewChat = useAppStore((s) => s.createNewChat);

  const [messageText, setMessageText] = useState('');
  const [chatId, setChatId] = useState<string | null>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const listRef = useRef<FlashList<Message>>(null);
  const hasInitialized = useRef(false);

  // Determine chat type from params
  const chatType = (params.type as 'circle' | 'crew' | 'dm') ||
    (params.userId ? 'dm' : params.crewId ? 'crew' : params.circleId ? 'circle' : 'dm');

  // Initialize chat on mount
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    let chat: Chat | null = null;

    if (chatType === 'dm' && params.userId) {
      // First try to find existing chat
      chat = chats.find(
        (c) =>
          c.type === 'dm' &&
          c.participants.some((p) => p.id === params.userId)
      ) || null;

      // If no chat exists, create one
      if (!chat) {
        chat = getOrCreateDmChat(params.userId);
      }
    } else if (chatType === 'circle' && params.circleId) {
      chat = chats.find(
        (c) => c.type === 'circle' && c.circleId === params.circleId
      ) || null;

      if (!chat) {
        chat = createNewChat('circle', { circleId: params.circleId });
      }
    } else if (chatType === 'crew' && params.crewId) {
      chat = chats.find(
        (c) => c.type === 'crew' && c.crewId === params.crewId
      ) || null;

      if (!chat) {
        chat = createNewChat('crew', { crewId: params.crewId, circleId: params.circleId });
      }
    }

    if (chat) {
      setChatId(chat.id);
    }
  }, []);

  // Get the current chat from store
  const chat = useMemo(() => {
    if (!chatId) return null;
    return chats.find((c) => c.id === chatId) || null;
  }, [chats, chatId]);

  // Get chat info for header
  const chatInfo = useMemo(() => {
    if (chatType === 'dm') {
      // Find other user from chat or from params
      let otherUser = chat?.participants.find((p) => p.id !== currentUser?.id);

      // If no chat yet, find user from mockUsers
      if (!otherUser && params.userId) {
        otherUser = mockUsers.find((u) => u.id === params.userId);
      }

      return {
        name: otherUser?.displayName || 'Unknown',
        iconUrl: otherUser?.avatarUrl || '',
        subtitle: otherUser?.vibeStatus
          ? `${otherUser.vibeStatus.emoji} ${otherUser.vibeStatus.text}`
          : 'Direct Message',
        otherUserId: otherUser?.id,
      };
    }
    if (chatType === 'circle' && params.circleId) {
      const circle = circles.find((c) => c.id === params.circleId);
      return {
        name: circle?.name || 'Unknown Circle',
        iconUrl: circle?.iconUrl || '',
        subtitle: `${circle?.memberCount || 0} members`,
      };
    }
    if (chatType === 'crew' && params.crewId) {
      const crew = crews.find((c) => c.id === params.crewId);
      return {
        name: crew?.name || 'Unknown Crew',
        iconUrl: crew?.iconUrl || '',
        subtitle: `${crew?.memberCount || 0} members`,
      };
    }
    return { name: 'Chat', iconUrl: '', subtitle: '' };
  }, [chatType, chat, circles, crews, currentUser?.id, params.userId, params.circleId, params.crewId]);

  // Mark chat as read when opened
  useEffect(() => {
    if (chat && chat.unreadCount > 0) {
      markChatRead(chat.id);
    }
  }, [chat?.id, chat?.unreadCount, markChatRead]);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

  const handleSend = useCallback(() => {
    if (!messageText.trim() || !chat) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    sendMessage(chat.id, messageText.trim());
    setMessageText('');

    // Scroll to bottom after a short delay
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messageText, chat, sendMessage]);

  const handleInfoPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (chatType === 'circle' && params.circleId) {
      router.push(`/circle-members?circleId=${params.circleId}`);
    } else if (chatType === 'crew' && params.crewId && params.circleId) {
      router.push(`/circle-members?circleId=${params.circleId}`);
    } else if (chatType === 'dm' && (chatInfo as { otherUserId?: string }).otherUserId) {
      router.push(`/user-profile?userId=${(chatInfo as { otherUserId?: string }).otherUserId}`);
    }
  }, [chatType, params, chatInfo, router]);

  const handleLongPressMessage = useCallback((messageId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedMessageId(messageId);
    setShowReactionPicker(true);
  }, []);

  const handleSelectReaction = useCallback((emoji: string) => {
    if (!chat || !selectedMessageId) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Check if user already has this reaction
    const message = chat.messages.find((m) => m.id === selectedMessageId);
    const userReaction = message?.reactions?.find((r) => r.userId === currentUser?.id);

    if (userReaction?.emoji === emoji) {
      removeMessageReaction(chat.id, selectedMessageId);
    } else {
      addMessageReaction(chat.id, selectedMessageId, emoji);
    }

    setShowReactionPicker(false);
    setSelectedMessageId(null);
  }, [chat, selectedMessageId, currentUser?.id, addMessageReaction, removeMessageReaction]);

  const renderMessage = useCallback(({ item, index }: { item: Message; index: number }) => {
    const isOwnMessage = item.senderId === currentUser?.id;
    const messages = chat?.messages || [];
    const showAvatar =
      !isOwnMessage &&
      (index === 0 || messages[index - 1]?.senderId !== item.senderId);
    const showName = chatType !== 'dm' && showAvatar;

    // Group reactions by emoji
    const reactionCounts = (item.reactions || []).reduce(
      (acc, r) => {
        acc[r.emoji] = (acc[r.emoji] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
    const hasReactions = Object.keys(reactionCounts).length > 0;
    const userReaction = item.reactions?.find((r) => r.userId === currentUser?.id);

    return (
      <View
        className={`px-4 py-1 ${isOwnMessage ? 'items-end' : 'items-start'}`}
      >
        <View className={`flex-row ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
          {!isOwnMessage && (
            <View className="w-8 mr-2">
              {showAvatar && (
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push(`/user-profile?userId=${item.senderId}`);
                  }}
                >
                  <Image
                    source={{ uri: item.sender.avatarUrl }}
                    style={{ width: 32, height: 32, borderRadius: 16 }}
                    contentFit="cover"
                  />
                </Pressable>
              )}
            </View>
          )}

          <Pressable
            onLongPress={() => handleLongPressMessage(item.id)}
            delayLongPress={300}
            className={`max-w-[75%] rounded-2xl px-4 py-2 ${
              isOwnMessage
                ? 'bg-tribes-accent rounded-br-sm'
                : 'bg-tribes-card rounded-bl-sm'
            }`}
          >
            {showName && (
              <Text className="text-tribes-accent text-xs font-medium mb-1">
                {item.sender.displayName}
              </Text>
            )}
            <Text className="text-white">{item.text}</Text>
            <Text
              className={`text-xs mt-1 ${isOwnMessage ? 'text-white/60' : 'text-tribes-muted'}`}
            >
              {getTimeAgo(item.createdAt)}
            </Text>
          </Pressable>
        </View>

        {/* Reactions display */}
        {hasReactions && (
          <View
            className={`flex-row mt-1 ${isOwnMessage ? 'mr-1' : 'ml-10'}`}
            style={{ gap: 4 }}
          >
            {Object.entries(reactionCounts).map(([emoji, count]) => (
              <Pressable
                key={emoji}
                onPress={() => {
                  setSelectedMessageId(item.id);
                  handleSelectReaction(emoji);
                }}
                className={`flex-row items-center rounded-full px-2 py-0.5 ${
                  userReaction?.emoji === emoji ? 'bg-tribes-accent/30' : 'bg-tribes-card'
                }`}
                style={{ borderWidth: 1, borderColor: userReaction?.emoji === emoji ? '#FF7B4A' : '#292524' }}
              >
                <Text className="text-sm">{emoji}</Text>
                {count > 1 && (
                  <Text className="text-white text-xs ml-1">{count}</Text>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </View>
    );
  }, [currentUser?.id, chat?.messages, chatType, router, handleLongPressMessage, handleSelectReaction]);

  // Show loading state while initializing
  if (!chatId && !chat) {
    // Still allow rendering if we have enough info to show the header
    if (!params.userId && !params.circleId && !params.crewId) {
      return (
        <View className="flex-1 bg-tribes-bg items-center justify-center">
          <Text className="text-white">Chat not found</Text>
          <Pressable onPress={handleBack} className="mt-4">
            <Text className="text-tribes-accent">Go back</Text>
          </Pressable>
        </View>
      );
    }
  }

  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
          <Pressable onPress={handleBack} className="mr-3">
            <ArrowLeft size={24} color="#fff" />
          </Pressable>

          <Pressable onPress={handleInfoPress} className="flex-row items-center flex-1">
            {chatInfo.iconUrl ? (
              <Image
                source={{ uri: chatInfo.iconUrl }}
                style={{ width: 40, height: 40, borderRadius: 20 }}
                contentFit="cover"
              />
            ) : (
              <View className="w-10 h-10 rounded-full bg-tribes-card items-center justify-center">
                <Users size={20} color="#78716C" />
              </View>
            )}

            <View className="ml-3 flex-1">
              <Text className="text-white font-semibold">{chatInfo.name}</Text>
              <Text className="text-tribes-muted text-sm">{chatInfo.subtitle}</Text>
            </View>
          </Pressable>

          <Pressable onPress={handleInfoPress} className="p-2">
            <Info size={20} color="#78716C" />
          </Pressable>
        </View>

        {/* Messages */}
        <View className="flex-1">
          <FlashList
            ref={listRef}
            data={chat?.messages || []}
            renderItem={renderMessage}
            estimatedItemSize={80}
            ListEmptyComponent={
              <View className="items-center justify-center py-20">
                <Text className="text-tribes-muted text-lg">No messages yet</Text>
                <Text className="text-tribes-muted text-sm mt-2">
                  Start the conversation!
                </Text>
              </View>
            }
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingVertical: 16 }}
            onContentSizeChange={() => {
              if (chat?.messages && chat.messages.length > 0) {
                listRef.current?.scrollToEnd({ animated: false });
              }
            }}
          />
        </View>

        {/* Input */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={10}
        >
          <SafeAreaView edges={['bottom']}>
            <View className="flex-row items-center px-4 py-3 border-t border-tribes-border bg-tribes-bg">
              <TextInput
                className="flex-1 bg-tribes-card border border-tribes-border rounded-full px-4 py-3 text-white mr-3"
                placeholder="Type a message..."
                placeholderTextColor="#78716C"
                value={messageText}
                onChangeText={setMessageText}
                multiline
                maxLength={1000}
                onSubmitEditing={handleSend}
                returnKeyType="send"
              />
              <Pressable
                onPress={handleSend}
                disabled={!messageText.trim() || !chat}
                className={`w-12 h-12 rounded-full items-center justify-center ${
                  messageText.trim() && chat ? 'bg-tribes-accent' : 'bg-tribes-card'
                }`}
              >
                <Send size={20} color={messageText.trim() && chat ? '#fff' : '#78716C'} />
              </Pressable>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Reaction Picker Modal */}
      <Modal
        visible={showReactionPicker}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowReactionPicker(false);
          setSelectedMessageId(null);
        }}
      >
        <Pressable
          className="flex-1 bg-black/50 justify-end"
          onPress={() => {
            setShowReactionPicker(false);
            setSelectedMessageId(null);
          }}
        >
          <Animated.View
            entering={SlideInDown.duration(200)}
            exiting={FadeOut.duration(100)}
          >
            <Pressable
              className="bg-tribes-bg rounded-t-3xl p-4"
              onPress={(e) => e.stopPropagation()}
            >
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-white font-semibold text-lg">React to message</Text>
                <Pressable
                  onPress={() => {
                    setShowReactionPicker(false);
                    setSelectedMessageId(null);
                  }}
                >
                  <X size={24} color="#78716C" />
                </Pressable>
              </View>

              <View className="flex-row flex-wrap justify-center" style={{ gap: 12 }}>
                {availableReactions.map((emoji) => {
                  const message = chat?.messages.find((m) => m.id === selectedMessageId);
                  const isSelected = message?.reactions?.some(
                    (r) => r.userId === currentUser?.id && r.emoji === emoji
                  );

                  return (
                    <Pressable
                      key={emoji}
                      onPress={() => handleSelectReaction(emoji)}
                      className={`w-14 h-14 rounded-xl items-center justify-center ${
                        isSelected ? 'bg-tribes-accent/30' : 'bg-tribes-card'
                      }`}
                      style={{
                        borderWidth: isSelected ? 2 : 1,
                        borderColor: isSelected ? '#FF7B4A' : '#292524',
                      }}
                    >
                      <Text className="text-2xl">{emoji}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <SafeAreaView edges={['bottom']} />
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}
