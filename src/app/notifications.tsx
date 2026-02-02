import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, Heart, MessageCircle, UserPlus, Users, AtSign } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { getTimeAgo } from '@/lib/mock-data';

type NotificationType = 'reaction' | 'comment' | 'follow' | 'circle_invite' | 'mention';

type Notification = {
  id: string;
  type: NotificationType;
  userId: string;
  userAvatar: string;
  userName: string;
  message: string;
  postId?: string;
  circleId?: string;
  createdAt: Date;
  read: boolean;
};

// Generate mock notifications based on current data
const generateNotifications = (posts: any[], circles: any[], currentUserId: string): Notification[] => {
  const notifications: Notification[] = [];

  // Create notifications from reactions on user's posts
  posts
    .filter((post) => post.userId === currentUserId)
    .forEach((post) => {
      post.reactions.forEach((reaction: any, index: number) => {
        if (reaction.userId !== currentUserId) {
          const user = post.circle?.members?.find((m: any) => m.id === reaction.userId);
          if (user) {
            notifications.push({
              id: `reaction-${post.id}-${index}`,
              type: 'reaction',
              userId: user.id,
              userAvatar: user.avatarUrl,
              userName: user.displayName,
              message: `reacted ${reaction.emoji} to your post`,
              postId: post.id,
              createdAt: reaction.createdAt,
              read: false,
            });
          }
        }
      });

      // Comments
      post.comments.forEach((comment: any, index: number) => {
        if (comment.userId !== currentUserId) {
          notifications.push({
            id: `comment-${post.id}-${index}`,
            type: 'comment',
            userId: comment.user.id,
            userAvatar: comment.user.avatarUrl,
            userName: comment.user.displayName,
            message: `commented: "${comment.text.substring(0, 30)}${comment.text.length > 30 ? '...' : ''}"`,
            postId: post.id,
            createdAt: comment.createdAt,
            read: false,
          });
        }
      });
    });

  // Add some mock circle activity notifications
  circles.forEach((circle, index) => {
    if (circle.members.length > 1) {
      const otherMember = circle.members.find((m: any) => m.id !== currentUserId);
      if (otherMember) {
        notifications.push({
          id: `circle-activity-${index}`,
          type: 'circle_invite',
          userId: otherMember.id,
          userAvatar: otherMember.avatarUrl,
          userName: otherMember.displayName,
          message: `invited you to ${circle.name}`,
          circleId: circle.id,
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          read: true,
        });
      }
    }
  });

  // Sort by date, newest first
  return notifications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export default function NotificationsScreen() {
  const router = useRouter();
  const posts = useAppStore((s) => s.posts);
  const circles = useAppStore((s) => s.circles);
  const currentUser = useAppStore((s) => s.currentUser);

  const notifications = useMemo(() => {
    if (!currentUser) return [];
    return generateNotifications(posts, circles, currentUser.id);
  }, [posts, circles, currentUser?.id]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleNotificationPress = (notification: Notification) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (notification.type === 'reaction' || notification.type === 'comment' || notification.type === 'mention') {
      if (notification.postId) {
        router.push(`/comments?postId=${notification.postId}`);
      }
    } else if (notification.type === 'follow') {
      router.push(`/user-profile?userId=${notification.userId}`);
    } else if (notification.type === 'circle_invite') {
      if (notification.circleId) {
        router.push(`/circle-members?circleId=${notification.circleId}`);
      }
    }
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'reaction':
        return <Heart size={16} color="#FF7B4A" fill="#FF7B4A" />;
      case 'comment':
        return <MessageCircle size={16} color="#00D4FF" />;
      case 'follow':
        return <UserPlus size={16} color="#4ADE80" />;
      case 'circle_invite':
        return <Users size={16} color="#FF4A6B" />;
      case 'mention':
        return <AtSign size={16} color="#FFD700" />;
      default:
        return null;
    }
  };

  const getIconBgColor = (type: NotificationType) => {
    switch (type) {
      case 'reaction':
        return '#FF7B4A20';
      case 'comment':
        return '#00D4FF20';
      case 'follow':
        return '#4ADE8020';
      case 'circle_invite':
        return '#FF4A6B20';
      case 'mention':
        return '#FFD70020';
      default:
        return '#29252420';
    }
  };

  // Group notifications by date
  const groupedNotifications = useMemo(() => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const groups: { title: string; notifications: Notification[] }[] = [
      { title: 'Today', notifications: [] },
      { title: 'Yesterday', notifications: [] },
      { title: 'This Week', notifications: [] },
      { title: 'Earlier', notifications: [] },
    ];

    notifications.forEach((notification) => {
      const date = new Date(notification.createdAt);
      if (date.toDateString() === today.toDateString()) {
        groups[0].notifications.push(notification);
      } else if (date.toDateString() === yesterday.toDateString()) {
        groups[1].notifications.push(notification);
      } else if (date > new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)) {
        groups[2].notifications.push(notification);
      } else {
        groups[3].notifications.push(notification);
      }
    });

    return groups.filter((group) => group.notifications.length > 0);
  }, [notifications]);

  return (
    <View className="flex-1 bg-tribes-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 border-b border-tribes-border">
          <Pressable onPress={handleBack} className="mr-4">
            <ArrowLeft size={24} color="#fff" />
          </Pressable>
          <Text className="text-white font-semibold text-lg flex-1">Notifications</Text>
          {notifications.filter((n) => !n.read).length > 0 && (
            <View className="bg-tribes-accent rounded-full px-2 py-1">
              <Text className="text-white text-xs font-bold">
                {notifications.filter((n) => !n.read).length} new
              </Text>
            </View>
          )}
        </View>

        {notifications.length === 0 ? (
          <View className="flex-1 items-center justify-center px-4">
            <View className="w-20 h-20 rounded-full bg-tribes-card items-center justify-center mb-4">
              <Heart size={32} color="#78716C" />
            </View>
            <Text className="text-white text-lg font-semibold">No notifications yet</Text>
            <Text className="text-tribes-muted text-center mt-2">
              When someone reacts to your posts or invites you to a circle, you'll see it here
            </Text>
          </View>
        ) : (
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {groupedNotifications.map((group) => (
              <View key={group.title}>
                <View className="px-4 py-3 bg-tribes-card/50">
                  <Text className="text-tribes-muted text-sm font-medium">{group.title}</Text>
                </View>

                {group.notifications.map((notification) => (
                  <Pressable
                    key={notification.id}
                    onPress={() => handleNotificationPress(notification)}
                    className={`flex-row items-center px-4 py-3 border-b border-tribes-border ${
                      !notification.read ? 'bg-tribes-accent/5' : ''
                    }`}
                  >
                    {/* Avatar with icon overlay */}
                    <View className="relative">
                      <Image
                        source={{ uri: notification.userAvatar }}
                        style={{ width: 48, height: 48, borderRadius: 24 }}
                        contentFit="cover"
                      />
                      <View
                        className="absolute -bottom-1 -right-1 rounded-full p-1.5"
                        style={{ backgroundColor: getIconBgColor(notification.type) }}
                      >
                        {getNotificationIcon(notification.type)}
                      </View>
                    </View>

                    {/* Content */}
                    <View className="flex-1 ml-3">
                      <Text className="text-white">
                        <Text className="font-semibold">{notification.userName}</Text>{' '}
                        {notification.message}
                      </Text>
                      <Text className="text-tribes-muted text-sm mt-1">
                        {getTimeAgo(notification.createdAt)}
                      </Text>
                    </View>

                    {/* Unread indicator */}
                    {!notification.read && (
                      <View className="w-2 h-2 rounded-full bg-tribes-accent" />
                    )}
                  </Pressable>
                ))}
              </View>
            ))}

            <View className="h-8" />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}
