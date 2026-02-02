import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { Story, User } from '@/lib/store';

type StoryAvatarProps = {
  user: User;
  hasUnviewedStory: boolean;
  isCircleStory?: boolean;
  circleName?: string;
  onPress: () => void;
  size?: 'small' | 'medium' | 'large';
};

export function StoryAvatar({
  user,
  hasUnviewedStory,
  isCircleStory,
  circleName,
  onPress,
  size = 'medium',
}: StoryAvatarProps) {
  const sizeClasses = {
    small: { container: 'w-14', avatar: 'w-12 h-12', ring: 2 },
    medium: { container: 'w-18', avatar: 'w-16 h-16', ring: 3 },
    large: { container: 'w-22', avatar: 'w-20 h-20', ring: 3 },
  };

  const config = sizeClasses[size];

  return (
    <Pressable onPress={onPress} className="items-center mr-4">
      <View
        className={`rounded-full p-0.5 ${hasUnviewedStory ? '' : 'border-2 border-tribes-border'}`}
      >
        {hasUnviewedStory ? (
          <LinearGradient
            colors={['#FF7B4A', '#FF4A6B', '#FF7B4A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 999,
              padding: config.ring,
            }}
          >
            <View className="bg-tribes-bg rounded-full p-0.5">
              <Image
                source={{ uri: user.avatarUrl }}
                style={{
                  width: size === 'small' ? 48 : size === 'medium' ? 64 : 80,
                  height: size === 'small' ? 48 : size === 'medium' ? 64 : 80,
                  borderRadius: 999,
                }}
                contentFit="cover"
              />
            </View>
          </LinearGradient>
        ) : (
          <Image
            source={{ uri: user.avatarUrl }}
            style={{
              width: size === 'small' ? 48 : size === 'medium' ? 64 : 80,
              height: size === 'small' ? 48 : size === 'medium' ? 64 : 80,
              borderRadius: 999,
            }}
            contentFit="cover"
          />
        )}
      </View>
      <Text
        className="text-white text-xs mt-1 text-center"
        numberOfLines={1}
        style={{ width: size === 'small' ? 56 : size === 'medium' ? 72 : 88 }}
      >
        {isCircleStory ? circleName : user.displayName.split(' ')[0]}
      </Text>
    </Pressable>
  );
}
