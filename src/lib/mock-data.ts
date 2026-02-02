import type { User, Circle, Crew, Post, Story, Chat, Message } from './store';

// Current user (logged in user)
export const mockCurrentUser: User = {
  id: 'user-1',
  phoneNumber: '+1234567890',
  displayName: 'Alex Chen',
  username: 'alexchen',
  avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
  vibeStatus: {
    emoji: '🔥',
    text: 'feeling creative',
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  locationSharingEnabled: true,
  lastLocation: {
    latitude: 37.7749,
    longitude: -122.4194,
    updatedAt: new Date(),
  },
};

// Mock users
export const mockUsers: User[] = [
  mockCurrentUser,
  {
    id: 'user-2',
    phoneNumber: '+1234567891',
    displayName: 'Sarah Kim',
    username: 'sarahk',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    vibeStatus: {
      emoji: '✨',
      text: 'weekend vibes',
      updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
    locationSharingEnabled: true,
    lastLocation: {
      latitude: 37.7849,
      longitude: -122.4094,
      updatedAt: new Date(Date.now() - 30 * 60 * 1000),
    },
  },
  {
    id: 'user-3',
    phoneNumber: '+1234567892',
    displayName: 'Mike Johnson',
    username: 'mikej',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
    vibeStatus: {
      emoji: '💪',
      text: 'gym mode',
      updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
    locationSharingEnabled: true,
    lastLocation: {
      latitude: 37.7649,
      longitude: -122.4294,
      updatedAt: new Date(Date.now() - 15 * 60 * 1000),
    },
  },
  {
    id: 'user-4',
    phoneNumber: '+1234567893',
    displayName: 'Emma Wilson',
    username: 'emmaw',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
    vibeStatus: {
      emoji: '🎵',
      text: 'music session',
      updatedAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    locationSharingEnabled: false,
  },
  {
    id: 'user-5',
    phoneNumber: '+1234567894',
    displayName: 'James Lee',
    username: 'jamesl',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
    vibeStatus: {
      emoji: '☕',
      text: 'coffee break',
      updatedAt: new Date(Date.now() - 5 * 60 * 1000),
    },
    locationSharingEnabled: true,
    lastLocation: {
      latitude: 37.7549,
      longitude: -122.4394,
      updatedAt: new Date(Date.now() - 5 * 60 * 1000),
    },
  },
  {
    id: 'user-6',
    phoneNumber: '+1234567895',
    displayName: 'Olivia Brown',
    username: 'oliviab',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200',
    vibeStatus: {
      emoji: '🌴',
      text: 'vacation mode',
      updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
    locationSharingEnabled: true,
    lastLocation: {
      latitude: 37.7949,
      longitude: -122.3994,
      updatedAt: new Date(Date.now() - 45 * 60 * 1000),
    },
  },
];

// Mock circles
export const mockCircles: Circle[] = [
  {
    id: 'circle-1',
    name: 'Squad 🔥',
    iconUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200',
    memberCount: 18,
    members: mockUsers.slice(0, 5),
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
    lastActivityAt: new Date(Date.now() - 5 * 60 * 1000),
  },
  {
    id: 'circle-2',
    name: 'College Friends',
    iconUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=200',
    memberCount: 24,
    members: mockUsers.slice(1, 6),
    createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
    lastActivityAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'circle-3',
    name: 'Work Buddies',
    iconUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=200',
    memberCount: 12,
    members: mockUsers.slice(0, 4),
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
    lastActivityAt: new Date(Date.now() - 30 * 60 * 1000),
  },
];

// Mock crews
export const mockCrews: Crew[] = [
  {
    id: 'crew-1',
    circleId: 'circle-1',
    name: 'Gym Bros',
    iconUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=200',
    memberCount: 6,
    members: mockUsers.slice(0, 3),
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    lastActivityAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
  },
  {
    id: 'crew-2',
    circleId: 'circle-1',
    name: 'Coffee Crew',
    iconUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200',
    memberCount: 4,
    members: mockUsers.slice(2, 5),
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    lastActivityAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
];

// Mock posts
export const mockPosts: Post[] = [
  {
    id: 'post-1',
    userId: 'user-2',
    user: mockUsers[1],
    circleId: 'circle-1',
    circle: mockCircles[0],
    imageUrl: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=600',
    caption: 'Perfect sunset at the beach today! Nothing beats this view 🌅',
    vibeTag: { emoji: '✨', text: 'peaceful', updatedAt: new Date() },
    location: 'Ocean Beach, SF',
    reactions: [
      { userId: 'user-1', emoji: '❤️', createdAt: new Date() },
      { userId: 'user-3', emoji: '🔥', createdAt: new Date() },
      { userId: 'user-4', emoji: '❤️', createdAt: new Date() },
    ],
    comments: [
      {
        id: 'comment-1',
        userId: 'user-3',
        user: mockUsers[2],
        text: 'Wow, amazing shot! 📸',
        createdAt: new Date(Date.now() - 30 * 60 * 1000),
      },
      {
        id: 'comment-2',
        userId: 'user-1',
        user: mockUsers[0],
        text: 'Need to go there soon!',
        createdAt: new Date(Date.now() - 15 * 60 * 1000),
      },
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'post-2',
    userId: 'user-3',
    user: mockUsers[2],
    circleId: 'circle-1',
    circle: mockCircles[0],
    imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600',
    caption: 'New PR today! 💪 Nothing can stop the grind',
    vibeTag: { emoji: '💪', text: 'motivated', updatedAt: new Date() },
    location: 'Fitness SF',
    reactions: [
      { userId: 'user-2', emoji: '💪', createdAt: new Date() },
      { userId: 'user-5', emoji: '🔥', createdAt: new Date() },
    ],
    comments: [
      {
        id: 'comment-3',
        userId: 'user-5',
        user: mockUsers[4],
        text: 'Beast mode! 🦍',
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      },
    ],
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
  {
    id: 'post-3',
    userId: 'user-4',
    user: mockUsers[3],
    circleId: 'circle-2',
    circle: mockCircles[1],
    imageUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600',
    caption: 'Late night studio session. New track coming soon! 🎵',
    vibeTag: { emoji: '🎵', text: 'creative', updatedAt: new Date() },
    location: 'Home Studio',
    reactions: [
      { userId: 'user-1', emoji: '🎵', createdAt: new Date() },
      { userId: 'user-2', emoji: '❤️', createdAt: new Date() },
      { userId: 'user-6', emoji: '🔥', createdAt: new Date() },
    ],
    comments: [],
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
  {
    id: 'post-4',
    userId: 'user-5',
    user: mockUsers[4],
    circleId: 'circle-3',
    circle: mockCircles[2],
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600',
    caption: 'Best coffee spot in the city. Highly recommend! ☕',
    vibeTag: { emoji: '☕', text: 'relaxed', updatedAt: new Date() },
    location: 'Blue Bottle Coffee',
    reactions: [
      { userId: 'user-1', emoji: '☕', createdAt: new Date() },
      { userId: 'user-3', emoji: '❤️', createdAt: new Date() },
    ],
    comments: [
      {
        id: 'comment-4',
        userId: 'user-1',
        user: mockUsers[0],
        text: 'Adding this to my list!',
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      },
    ],
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
  {
    id: 'post-5',
    userId: 'user-6',
    user: mockUsers[5],
    circleId: 'circle-2',
    circle: mockCircles[1],
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600',
    caption: 'Finally on vacation! 🌴 Time to disconnect and recharge',
    vibeTag: { emoji: '🌴', text: 'vacation mode', updatedAt: new Date() },
    location: 'Maldives',
    reactions: [
      { userId: 'user-2', emoji: '😍', createdAt: new Date() },
      { userId: 'user-4', emoji: '❤️', createdAt: new Date() },
      { userId: 'user-5', emoji: '🔥', createdAt: new Date() },
    ],
    comments: [
      {
        id: 'comment-5',
        userId: 'user-2',
        user: mockUsers[1],
        text: 'So jealous right now! 😭',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      },
      {
        id: 'comment-6',
        userId: 'user-4',
        user: mockUsers[3],
        text: 'Bring me back some sunshine!',
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      },
    ],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
];

// Mock stories
export const mockStories: Story[] = [
  {
    id: 'story-1',
    userId: 'user-2',
    user: mockUsers[1],
    circleId: 'circle-1',
    mediaUrl: 'https://images.unsplash.com/photo-1682686581484-a220483e6291?w=600',
    mediaType: 'image',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    expiresAt: new Date(Date.now() + 22 * 60 * 60 * 1000),
    viewedBy: [],
  },
  {
    id: 'story-2',
    userId: 'user-3',
    user: mockUsers[2],
    circleId: 'circle-1',
    mediaUrl: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600',
    mediaType: 'image',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    expiresAt: new Date(Date.now() + 20 * 60 * 60 * 1000),
    viewedBy: ['user-1'],
  },
  {
    id: 'story-3',
    userId: 'user-4',
    user: mockUsers[3],
    mediaUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600',
    mediaType: 'image',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    expiresAt: new Date(Date.now() + 18 * 60 * 60 * 1000),
    viewedBy: [],
  },
  {
    id: 'story-4',
    userId: 'user-5',
    user: mockUsers[4],
    circleId: 'circle-3',
    mediaUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600',
    mediaType: 'image',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    expiresAt: new Date(Date.now() + 23 * 60 * 60 * 1000),
    viewedBy: [],
  },
];

// Mock chats
export const mockChats: Chat[] = [
  {
    id: 'chat-circle-1',
    type: 'circle',
    circleId: 'circle-1',
    participants: mockUsers.slice(0, 5),
    messages: [
      {
        id: 'msg-1',
        senderId: 'user-2',
        sender: mockUsers[1],
        text: 'Who\'s down for dinner tonight?',
        createdAt: new Date(Date.now() - 30 * 60 * 1000),
        readBy: ['user-1', 'user-2'],
      },
      {
        id: 'msg-2',
        senderId: 'user-3',
        sender: mockUsers[2],
        text: 'I\'m in! Where are we thinking?',
        createdAt: new Date(Date.now() - 25 * 60 * 1000),
        readBy: ['user-1', 'user-2', 'user-3'],
      },
      {
        id: 'msg-3',
        senderId: 'user-1',
        sender: mockUsers[0],
        text: 'That new Thai place downtown looks good',
        createdAt: new Date(Date.now() - 20 * 60 * 1000),
        readBy: ['user-1', 'user-2', 'user-3'],
      },
    ],
    lastMessageAt: new Date(Date.now() - 20 * 60 * 1000),
    unreadCount: 0,
  },
  {
    id: 'chat-circle-2',
    type: 'circle',
    circleId: 'circle-2',
    participants: mockUsers.slice(1, 6),
    messages: [
      {
        id: 'msg-4',
        senderId: 'user-4',
        sender: mockUsers[3],
        text: 'Reunion coming up! Who can make it?',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        readBy: ['user-4', 'user-5'],
      },
    ],
    lastMessageAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    unreadCount: 1,
  },
  {
    id: 'chat-crew-1',
    type: 'crew',
    crewId: 'crew-1',
    circleId: 'circle-1',
    participants: mockUsers.slice(0, 3),
    messages: [
      {
        id: 'msg-5',
        senderId: 'user-3',
        sender: mockUsers[2],
        text: 'Leg day tomorrow. Don\'t skip!',
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
        readBy: ['user-3'],
      },
    ],
    lastMessageAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    unreadCount: 1,
  },
  {
    id: 'chat-dm-1',
    type: 'dm',
    participants: [mockUsers[0], mockUsers[1]],
    messages: [
      {
        id: 'msg-6',
        senderId: 'user-2',
        sender: mockUsers[1],
        text: 'Hey! Did you see my story?',
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
        readBy: ['user-2'],
      },
      {
        id: 'msg-7',
        senderId: 'user-1',
        sender: mockUsers[0],
        text: 'Yes! That sunset was incredible 🌅',
        createdAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
        readBy: ['user-1', 'user-2'],
      },
    ],
    lastMessageAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
    unreadCount: 0,
  },
];

// Helper function to get time ago string
export function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(date).toLocaleDateString();
}

// Available reactions
export const availableReactions = ['❤️', '🔥', '😍', '😂', '💪', '☕', '🎵', '✨', '👏', '💯'];

// Vibe options
export const vibeOptions = [
  { emoji: '🔥', text: 'feeling creative' },
  { emoji: '✨', text: 'weekend vibes' },
  { emoji: '💪', text: 'gym mode' },
  { emoji: '🎵', text: 'music session' },
  { emoji: '☕', text: 'coffee break' },
  { emoji: '🌴', text: 'vacation mode' },
  { emoji: '💼', text: 'work mode' },
  { emoji: '🎮', text: 'gaming' },
  { emoji: '📚', text: 'studying' },
  { emoji: '😴', text: 'sleepy' },
];
