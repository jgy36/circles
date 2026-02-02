import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, Dimensions, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Settings, MapPin, Zap, Grid3X3, Edit3, Camera, ImageIcon, X } from 'lucide-react-native';
import { useAppStore } from '@/lib/store';
import { getTimeAgo, vibeOptions } from '@/lib/mock-data';
import { StoryAvatar } from '@/components/StoryAvatar';

const { width } = Dimensions.get('window');
const GRID_GAP = 2;
const GRID_COLUMNS = 3;
const IMAGE_SIZE = (width - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;
const BACKGROUND_HEIGHT = width * 0.6;

export default function ProfileScreen() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const posts = useAppStore((s) => s.posts);
  const circles = useAppStore((s) => s.circles);
  const stories = useAppStore((s) => s.stories);

  const [showVibePicker, setShowVibePicker] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);

  // Get user's posts
  const userPosts = useMemo(() => {
    return posts.filter((p) => p.userId === currentUser?.id);
  }, [posts, currentUser?.id]);

  // Get user's circles
  const userCircles = useMemo(() => {
    return circles.filter((c) =>
      c.members.some((m) => m.id === currentUser?.id)
    );
  }, [circles, currentUser?.id]);

  // Check if user has stories
  const userStories = useMemo(() => {
    return stories.filter((s) => s.userId === currentUser?.id);
  }, [stories, currentUser?.id]);

  const hasStory = userStories.length > 0;
  const hasUnviewedStory = userStories.some(
    (s) => !s.viewedBy.includes(currentUser?.id || '')
  );

  const handleOpenSettings = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/settings');
  };

  const handleOpenCircleMembers = (circleId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/circle-members?circleId=${circleId}`);
  };

  const handleSeeOnMap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Navigate to map - it will auto-center on user's location
    router.push('/(tabs)/map');
  };

  const handleProfilePictureTap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (hasStory) {
      router.push(`/story-viewer?userId=${currentUser?.id}`);
    } else {
      // If no story, go to create
      router.push('/(tabs)/create');
    }
  };

  const handleEditProfile = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/profile-setup');
  };

  const handleChangeVibe = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowVibePicker(true);
  };

  const handleSelectVibe = (vibe: { emoji: string; text: string } | null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        vibeStatus: vibe ? { ...vibe, updatedAt: new Date() } : null,
      });
    }
    setShowVibePicker(false);
  };

  const pickBackgroundImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!result.canceled) {
      setBackgroundImage(result.assets[0].uri);
    }
  };

  const takeBackgroundPhoto = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!result.canceled) {
      setBackgroundImage(result.assets[0].uri);
    }
  };

  if (!currentUser) {
    return (
      <View className="flex-1 bg-tribes-bg items-center justify-center">
        <Text className="text-white">Loading...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-tribes-bg">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Background Image */}
        <View style={{ width, height: BACKGROUND_HEIGHT }}>
          {backgroundImage ? (
            <Image
              source={{ uri: backgroundImage }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
            />
          ) : (
            <LinearGradient
              colors={['#FF7B4A30', '#1C1917', '#0C0A09']}
              style={{ width: '100%', height: '100%' }}
            />
          )}

          {/* Gradient overlay for readability */}
          <LinearGradient
            colors={['transparent', '#0C0A09']}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 100,
            }}
          />

          {/* Background edit button */}
          <Pressable
            onPress={pickBackgroundImage}
            onLongPress={takeBackgroundPhoto}
            className="absolute bottom-4 right-4 bg-black/50 rounded-full p-2 flex-row items-center"
          >
            <Camera size={16} color="#fff" />
            <Text className="text-white text-xs ml-1">Edit</Text>
          </Pressable>
        </View>

        {/* Header - absolute positioned over background */}
        <SafeAreaView
          edges={['top']}
          style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
        >
          <View className="flex-row items-center justify-between px-4 py-3">
            <Text className="text-2xl font-bold text-white" style={{ textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }}>
              @{currentUser.username}
            </Text>
            <Pressable
              onPress={handleOpenSettings}
              className="w-10 h-10 rounded-full bg-black/30 items-center justify-center"
            >
              <Settings size={20} color="#fff" />
            </Pressable>
          </View>
        </SafeAreaView>

        {/* Profile Content - overlaps background */}
        <View style={{ marginTop: -60 }}>
          {/* Profile Header */}
          <View className="px-4 items-center">
            {/* Profile Picture with Story Ring */}
            <Pressable onPress={handleProfilePictureTap}>
              {hasStory ? (
                <LinearGradient
                  colors={hasUnviewedStory ? ['#FF7B4A', '#FF4A6B', '#FF7B4A'] : ['#292524', '#292524']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    borderRadius: 999,
                    padding: 3,
                  }}
                >
                  <View className="bg-tribes-bg rounded-full p-1">
                    <Image
                      source={{ uri: currentUser.avatarUrl }}
                      style={{ width: 100, height: 100, borderRadius: 50 }}
                      contentFit="cover"
                    />
                  </View>
                </LinearGradient>
              ) : (
                <View className="relative">
                  <Image
                    source={{ uri: currentUser.avatarUrl }}
                    style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#292524' }}
                    contentFit="cover"
                  />
                  <View className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-tribes-accent items-center justify-center border-2 border-tribes-bg">
                    <Text className="text-white text-lg font-bold">+</Text>
                  </View>
                </View>
              )}
            </Pressable>

            <Text className="text-white text-xl font-bold mt-4">
              {currentUser.displayName}
            </Text>

            {/* Vibe Status - Tappable to change */}
            <Pressable onPress={handleChangeVibe}>
              {currentUser.vibeStatus ? (
                <View className="flex-row items-center bg-tribes-accent/20 px-4 py-2 rounded-full mt-3">
                  <Text className="text-xl mr-2">
                    {currentUser.vibeStatus.emoji}
                  </Text>
                  <Text className="text-tribes-accent font-medium">
                    {currentUser.vibeStatus.text}
                  </Text>
                  <Edit3 size={14} color="#FF7B4A" style={{ marginLeft: 8 }} />
                </View>
              ) : (
                <View className="flex-row items-center bg-tribes-card border border-tribes-border px-4 py-2 rounded-full mt-3">
                  <Zap size={16} color="#78716C" />
                  <Text className="text-tribes-muted ml-2">Set your vibe</Text>
                </View>
              )}
            </Pressable>
            {currentUser.vibeStatus && (
              <Text className="text-tribes-muted text-sm mt-2">
                Last updated {getTimeAgo(currentUser.vibeStatus.updatedAt)}
              </Text>
            )}

            {/* Edit Profile Button */}
            <Pressable
              onPress={handleEditProfile}
              className="flex-row items-center bg-tribes-card border border-tribes-border rounded-xl px-6 py-3 mt-4"
            >
              <Edit3 size={18} color="#fff" />
              <Text className="text-white font-medium ml-2">Edit Profile</Text>
            </Pressable>
          </View>

          {/* Quick Actions - Only See on Map and Change Vibe for own profile */}
          <View className="flex-row justify-center px-4 mt-6 mb-6" style={{ gap: 16 }}>
            {currentUser.locationSharingEnabled && (
              <Pressable
                onPress={handleSeeOnMap}
                className="items-center bg-tribes-card border border-tribes-border rounded-2xl px-5 py-4 flex-1"
              >
                <MapPin size={24} color="#FF7B4A" />
                <Text className="text-white text-sm mt-2">See on Map</Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleChangeVibe}
              className="items-center bg-tribes-card border border-tribes-border rounded-2xl px-5 py-4 flex-1"
            >
              <Zap size={24} color="#FF7B4A" />
              <Text className="text-white text-sm mt-2">Change Vibe</Text>
            </Pressable>
          </View>

          {/* My Circles */}
          <View className="px-4 mb-6">
            <Text className="text-white font-semibold text-lg mb-3">
              My Circles
            </Text>
            <View className="flex-row flex-wrap" style={{ gap: 12 }}>
              {userCircles.map((circle) => (
                <Pressable
                  key={circle.id}
                  onPress={() => handleOpenCircleMembers(circle.id)}
                  className="bg-tribes-card border border-tribes-border rounded-2xl p-4"
                  style={{ width: (width - 32 - 12) / 2 }}
                >
                  <View className="flex-row items-center mb-2">
                    <Image
                      source={{ uri: circle.iconUrl }}
                      style={{ width: 40, height: 40, borderRadius: 20 }}
                      contentFit="cover"
                    />
                    <View className="ml-3 flex-1">
                      <Text
                        className="text-white font-semibold"
                        numberOfLines={1}
                      >
                        {circle.name}
                      </Text>
                      <Text className="text-tribes-muted text-xs">
                        {circle.memberCount} members
                      </Text>
                    </View>
                  </View>
                  <Text className="text-tribes-muted text-xs">
                    Active {getTimeAgo(circle.lastActivityAt)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Posts Grid */}
          <View className="px-4 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Grid3X3 size={20} color="#fff" />
                <Text className="text-white font-semibold text-lg ml-2">
                  Posts
                </Text>
              </View>
              <Text className="text-tribes-muted">
                {userPosts.length} posts
              </Text>
            </View>
          </View>

          {/* Grid */}
          {userPosts.length > 0 ? (
            <View className="flex-row flex-wrap">
              {userPosts.map((post, index) => (
                <Pressable
                  key={post.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={{
                    width: IMAGE_SIZE,
                    height: IMAGE_SIZE,
                    marginRight: (index + 1) % GRID_COLUMNS === 0 ? 0 : GRID_GAP,
                    marginBottom: GRID_GAP,
                  }}
                >
                  <Image
                    source={{ uri: post.imageUrl }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                  />
                </Pressable>
              ))}
            </View>
          ) : (
            <View className="items-center justify-center py-12">
              <Text className="text-tribes-muted">No posts yet</Text>
              <Text className="text-tribes-muted text-sm mt-1">
                Share your first moment with your circles
              </Text>
            </View>
          )}

          <View className="h-8" />
        </View>
      </ScrollView>

      {/* Vibe Picker Modal */}
      <Modal
        visible={showVibePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowVibePicker(false)}
      >
        <Pressable
          className="flex-1 bg-black/60 justify-end"
          onPress={() => setShowVibePicker(false)}
        >
          <Pressable
            className="bg-tribes-card rounded-t-3xl p-6"
            onPress={() => {}}
          >
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-white text-xl font-bold">Set Your Vibe</Text>
              <Pressable onPress={() => setShowVibePicker(false)}>
                <X size={24} color="#78716C" />
              </Pressable>
            </View>

            <View className="flex-row flex-wrap" style={{ gap: 10 }}>
              {vibeOptions.map((vibe) => {
                const isSelected = currentUser?.vibeStatus?.text === vibe.text;
                return (
                  <Pressable
                    key={vibe.text}
                    onPress={() => handleSelectVibe(vibe)}
                    className={`flex-row items-center px-4 py-3 rounded-full border ${
                      isSelected
                        ? 'bg-tribes-accent/20 border-tribes-accent'
                        : 'bg-tribes-bg border-tribes-border'
                    }`}
                  >
                    <Text className="text-xl mr-2">{vibe.emoji}</Text>
                    <Text className={isSelected ? 'text-tribes-accent' : 'text-white'}>
                      {vibe.text}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Clear vibe option */}
            {currentUser?.vibeStatus && (
              <Pressable
                onPress={() => handleSelectVibe(null)}
                className="mt-4 py-3 items-center"
              >
                <Text className="text-tribes-muted">Clear vibe status</Text>
              </Pressable>
            )}

            <View className="h-8" />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
