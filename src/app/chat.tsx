import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Send, Info } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { getTimeAgo } from '@/lib/mock-data';
import type { Message } from '@/lib/store';

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    type: 'circle' | 'crew' | 'dm';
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

  const [messageText, setMessageText] = useState('');
  const listRef = useRef<FlashList<Message>>(null);

  // Find the relevant chat
  const chat = useMemo(() => {
    if (params.type === 'dm' && params.userId) {
      return chats.find(
        (c) =>
          c.type === 'dm' &&
          c.participants.some((p) => p.id === params.userId)
      );
    }
    if (params.type === 'circle' && params.circleId) {
      return chats.find(
        (c) => c.type === 'circle' && c.circleId === params.circleId
      );
    }
    if (params.type === 'crew' && params.crewId) {
      return chats.find(
        (c) => c.type === 'crew' && c.crewId === params.crewId
      );
    }
    return null;
  }, [chats, params]);

  // Get chat title and icon
  const chatInfo = useMemo(() => {
    if (params.type === 'dm' && chat) {
      const otherUser = chat.participants.find((p) => p.id !== currentUser?.id);
      return {
        name: otherUser?.displayName || 'Unknown',
        iconUrl: otherUser?.avatarUrl || '',
        subtitle: otherUser?.vibeStatus
          ? `${otherUser.vibeStatus.emoji} ${otherUser.vibeStatus.text}`
          : 'Direct Message',
      };
    }
    if (params.type === 'circle' && params.circleId) {
      const circle = circles.find((c) => c.id === params.circleId);
      return {
        name: circle?.name || 'Unknown Circle',
        iconUrl: circle?.iconUrl || '',
        subtitle: `${circle?.memberCount || 0} members`,
      };
    }
    if (params.type === 'crew' && params.crewId) {
      const crew = crews.find((c) => c.id === params.crewId);
      return {
        name: crew?.name || 'Unknown Crew',
        iconUrl: crew?.iconUrl || '',
        subtitle: `${crew?.memberCount || 0} members`,
      };
    }
    return { name: 'Chat', iconUrl: '', subtitle: '' };
  }, [params, chat, circles, crews, currentUser?.id]);

  // Mark chat as read when opened
  useEffect(() => {
    if (chat) {
      markChatRead(chat.id);
    }
  }, [chat, markChatRead]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleSend = () => {
    if (!messageText.trim() || !chat) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    sendMessage(chat.id, messageText.trim());
    setMessageText('');

    // Scroll to bottom
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isOwnMessage = item.senderId === currentUser?.id;
    const showAvatar =
      !isOwnMessage &&
      (index === 0 || chat?.messages[index - 1]?.senderId !== item.senderId);

    return (
      <View
        className={`flex-row px-4 py-1 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
      >
        {!isOwnMessage && (
          <View className="w-8 mr-2">
            {showAvatar && (
              <Image
                source={{ uri: item.sender.avatarUrl }}
                style={{ width: 32, height: 32, borderRadius: 16 }}
                contentFit="cover"
              />
            )}
          </View>
        )}

        <View
          className={`max-w-[75%] rounded-2xl px-4 py-2 ${
            isOwnMessage
              ? 'bg-tribes-accent rounded-br-sm'
              : 'bg-tribes-card rounded-bl-sm'
          }`}
        >
          {!isOwnMessage && showAvatar && params.type !== 'dm' && (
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
        </View>
      </View>
    );
  };

  if (!chat) {
    return (
      <View className="flex-1 bg-tribes-bg items-center justify-center">
        <Text className="text-white">Chat not found</Text>
        <Pressable onPress={handleBack} className="mt-4">
          <Text className="text-tribes-accent">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
          <Pressable onPress={handleBack} className="mr-3">
            <ArrowLeft size={24} color="#fff" />
          </Pressable>

          <Image
            source={{ uri: chatInfo.iconUrl }}
            style={{ width: 40, height: 40, borderRadius: 20 }}
            contentFit="cover"
          />

          <View className="ml-3 flex-1">
            <Text className="text-white font-semibold">{chatInfo.name}</Text>
            <Text className="text-tribes-muted text-sm">{chatInfo.subtitle}</Text>
          </View>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (params.type === 'circle' && params.circleId) {
                router.push(`/circle-members?circleId=${params.circleId}`);
              } else if (params.type === 'dm' && params.userId) {
                router.push(`/user-profile?userId=${params.userId}`);
              }
            }}
            className="p-2"
          >
            <Info size={20} color="#78716C" />
          </Pressable>
        </View>

        {/* Messages */}
        <View className="flex-1">
          <FlashList
            ref={listRef}
            data={chat.messages}
            renderItem={renderMessage}
            estimatedItemSize={70}
            inverted={false}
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
              />
              <Pressable
                onPress={handleSend}
                disabled={!messageText.trim()}
                className={`w-12 h-12 rounded-full items-center justify-center ${
                  messageText.trim() ? 'bg-tribes-accent' : 'bg-tribes-card'
                }`}
              >
                <Send size={20} color={messageText.trim() ? '#fff' : '#78716C'} />
              </Pressable>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
