import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
export type VibeStatus = {
  emoji: string;
  text: string;
  updatedAt: Date;
};

export type User = {
  id: string;
  phoneNumber: string;
  displayName: string;
  username: string;
  avatarUrl: string;
  backgroundUrl?: string;
  vibeStatus: VibeStatus | null;
  locationSharingEnabled: boolean;
  lastLocation?: {
    latitude: number;
    longitude: number;
    updatedAt: Date;
  };
  defaultReactionEmoji?: string;
};

export type Circle = {
  id: string;
  name: string;
  iconUrl: string;
  memberCount: number;
  members: User[];
  createdAt: Date;
  lastActivityAt: Date;
};

export type Crew = {
  id: string;
  circleId: string;
  name: string;
  iconUrl: string;
  memberCount: number;
  members: User[];
  createdAt: Date;
  lastActivityAt: Date;
};

export type Reaction = {
  userId: string;
  emoji: string;
  createdAt: Date;
};

export type Comment = {
  id: string;
  userId: string;
  user: User;
  text: string;
  createdAt: Date;
};

export type Post = {
  id: string;
  userId: string;
  user: User;
  circleId: string;
  circle: Circle;
  imageUrl: string;
  caption: string;
  vibeTag?: VibeStatus;
  location?: string;
  reactions: Reaction[];
  comments: Comment[];
  createdAt: Date;
};

export type StoryTextOverlay = {
  text: string;
  color: string;
  fontSize: number;
  position: { x: number; y: number };
};

export type Story = {
  id: string;
  userId: string;
  user: User;
  circleId?: string;
  crewId?: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  textOverlays?: StoryTextOverlay[];
  location?: string;
  createdAt: Date;
  expiresAt: Date;
  viewedBy: string[];
};

export type MessageReaction = {
  emoji: string;
  userId: string;
  createdAt: Date;
};

export type Message = {
  id: string;
  senderId: string;
  sender: User;
  text: string;
  createdAt: Date;
  readBy: string[];
  reactions?: MessageReaction[];
};

export type Chat = {
  id: string;
  type: 'circle' | 'crew' | 'dm';
  circleId?: string;
  crewId?: string;
  participants: User[];
  messages: Message[];
  lastMessageAt: Date;
  unreadCount: number;
};

// Store State
interface AppState {
  // Auth
  isAuthenticated: boolean;
  isOnboarded: boolean;
  currentUser: User | null;

  // Circles & Crews
  circles: Circle[];
  crews: Crew[];
  selectedCircleId: string | null;

  // Feed
  posts: Post[];
  stories: Story[];

  // Chats
  chats: Chat[];

  // Actions
  setAuthenticated: (value: boolean) => void;
  setOnboarded: (value: boolean) => void;
  setCurrentUser: (user: User | null) => void;
  setSelectedCircleId: (id: string | null) => void;
  setCircles: (circles: Circle[]) => void;
  setCrews: (crews: Crew[]) => void;
  setPosts: (posts: Post[]) => void;
  setStories: (stories: Story[]) => void;
  setChats: (chats: Chat[]) => void;

  // Post Actions
  addReaction: (postId: string, emoji: string) => void;
  removeReaction: (postId: string) => void;
  addComment: (postId: string, text: string) => void;

  // Story Actions
  markStoryViewed: (storyId: string) => void;

  // Chat Actions
  sendMessage: (chatId: string, text: string) => void;
  markChatRead: (chatId: string) => void;
  addMessageReaction: (chatId: string, messageId: string, emoji: string) => void;
  removeMessageReaction: (chatId: string, messageId: string) => void;
  getOrCreateDmChat: (otherUserId: string) => Chat | null;
  createNewChat: (type: 'circle' | 'crew' | 'dm', options: { circleId?: string; crewId?: string; userId?: string }) => Chat | null;

  // Persistence
  loadPersistedState: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  isAuthenticated: false,
  isOnboarded: false,
  currentUser: null,
  circles: [],
  crews: [],
  selectedCircleId: null,
  posts: [],
  stories: [],
  chats: [],

  // Auth actions
  setAuthenticated: (value) => {
    set({ isAuthenticated: value });
    AsyncStorage.setItem('isAuthenticated', JSON.stringify(value));
  },

  setOnboarded: (value) => {
    set({ isOnboarded: value });
    AsyncStorage.setItem('isOnboarded', JSON.stringify(value));
  },

  setCurrentUser: (user) => {
    set({ currentUser: user });
    if (user) {
      AsyncStorage.setItem('currentUser', JSON.stringify(user));
    } else {
      AsyncStorage.removeItem('currentUser');
    }
  },

  // Circle actions
  setSelectedCircleId: (id) => set({ selectedCircleId: id }),
  setCircles: (circles) => set({ circles }),
  setCrews: (crews) => set({ crews }),

  // Feed actions
  setPosts: (posts) => set({ posts }),
  setStories: (stories) => set({ stories }),
  setChats: (chats) => set({ chats }),

  // Post reactions
  addReaction: (postId, emoji) => {
    const { posts, currentUser } = get();
    if (!currentUser) return;

    set({
      posts: posts.map((post) => {
        if (post.id !== postId) return post;

        // Remove existing reaction from user
        const filteredReactions = post.reactions.filter(
          (r) => r.userId !== currentUser.id
        );

        return {
          ...post,
          reactions: [
            ...filteredReactions,
            { userId: currentUser.id, emoji, createdAt: new Date() },
          ],
        };
      }),
    });
  },

  removeReaction: (postId) => {
    const { posts, currentUser } = get();
    if (!currentUser) return;

    set({
      posts: posts.map((post) => {
        if (post.id !== postId) return post;

        return {
          ...post,
          reactions: post.reactions.filter((r) => r.userId !== currentUser.id),
        };
      }),
    });
  },

  addComment: (postId, text) => {
    const { posts, currentUser } = get();
    if (!currentUser) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      userId: currentUser.id,
      user: currentUser,
      text,
      createdAt: new Date(),
    };

    set({
      posts: posts.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: [...post.comments, newComment],
        };
      }),
    });
  },

  // Story actions
  markStoryViewed: (storyId) => {
    const { stories, currentUser } = get();
    if (!currentUser) return;

    set({
      stories: stories.map((story) => {
        if (story.id !== storyId) return story;
        if (story.viewedBy.includes(currentUser.id)) return story;
        return {
          ...story,
          viewedBy: [...story.viewedBy, currentUser.id],
        };
      }),
    });
  },

  // Chat actions
  sendMessage: (chatId, text) => {
    const { chats, currentUser } = get();
    if (!currentUser) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      sender: currentUser,
      text,
      createdAt: new Date(),
      readBy: [currentUser.id],
    };

    set({
      chats: chats.map((chat) => {
        if (chat.id !== chatId) return chat;
        return {
          ...chat,
          messages: [...chat.messages, newMessage],
          lastMessageAt: new Date(),
        };
      }),
    });
  },

  markChatRead: (chatId) => {
    const { chats, currentUser } = get();
    if (!currentUser) return;

    set({
      chats: chats.map((chat) => {
        if (chat.id !== chatId) return chat;
        return {
          ...chat,
          unreadCount: 0,
          messages: chat.messages.map((msg) => ({
            ...msg,
            readBy: msg.readBy.includes(currentUser.id)
              ? msg.readBy
              : [...msg.readBy, currentUser.id],
          })),
        };
      }),
    });
  },

  addMessageReaction: (chatId, messageId, emoji) => {
    const { chats, currentUser } = get();
    if (!currentUser) return;

    set({
      chats: chats.map((chat) => {
        if (chat.id !== chatId) return chat;
        return {
          ...chat,
          messages: chat.messages.map((msg) => {
            if (msg.id !== messageId) return msg;

            // Remove existing reaction from user
            const existingReactions = msg.reactions || [];
            const filteredReactions = existingReactions.filter(
              (r) => r.userId !== currentUser.id
            );

            return {
              ...msg,
              reactions: [
                ...filteredReactions,
                { userId: currentUser.id, emoji, createdAt: new Date() },
              ],
            };
          }),
        };
      }),
    });
  },

  removeMessageReaction: (chatId, messageId) => {
    const { chats, currentUser } = get();
    if (!currentUser) return;

    set({
      chats: chats.map((chat) => {
        if (chat.id !== chatId) return chat;
        return {
          ...chat,
          messages: chat.messages.map((msg) => {
            if (msg.id !== messageId) return msg;
            return {
              ...msg,
              reactions: (msg.reactions || []).filter(
                (r) => r.userId !== currentUser.id
              ),
            };
          }),
        };
      }),
    });
  },

  getOrCreateDmChat: (otherUserId) => {
    const { chats, currentUser, circles } = get();
    if (!currentUser) return null;

    // Find existing DM chat
    const existingChat = chats.find(
      (c) =>
        c.type === 'dm' &&
        c.participants.some((p) => p.id === otherUserId) &&
        c.participants.some((p) => p.id === currentUser.id)
    );

    if (existingChat) return existingChat;

    // Find the other user from circles
    let otherUser: User | undefined;
    for (const circle of circles) {
      otherUser = circle.members.find((m) => m.id === otherUserId);
      if (otherUser) break;
    }

    if (!otherUser) return null;

    // Create new DM chat
    const newChat: Chat = {
      id: `dm-${Date.now()}`,
      type: 'dm',
      participants: [currentUser, otherUser],
      messages: [],
      lastMessageAt: new Date(),
      unreadCount: 0,
    };

    set({ chats: [...chats, newChat] });
    return newChat;
  },

  createNewChat: (type, options) => {
    const { chats, currentUser, circles, crews } = get();
    if (!currentUser) return null;

    if (type === 'dm' && options.userId) {
      return get().getOrCreateDmChat(options.userId);
    }

    if (type === 'circle' && options.circleId) {
      // Check if chat already exists
      const existing = chats.find(
        (c) => c.type === 'circle' && c.circleId === options.circleId
      );
      if (existing) return existing;

      const circle = circles.find((c) => c.id === options.circleId);
      if (!circle) return null;

      const newChat: Chat = {
        id: `circle-chat-${Date.now()}`,
        type: 'circle',
        circleId: options.circleId,
        participants: circle.members,
        messages: [],
        lastMessageAt: new Date(),
        unreadCount: 0,
      };

      set({ chats: [...chats, newChat] });
      return newChat;
    }

    if (type === 'crew' && options.crewId) {
      // Check if chat already exists
      const existing = chats.find(
        (c) => c.type === 'crew' && c.crewId === options.crewId
      );
      if (existing) return existing;

      const crew = crews.find((c) => c.id === options.crewId);
      if (!crew) return null;

      const newChat: Chat = {
        id: `crew-chat-${Date.now()}`,
        type: 'crew',
        crewId: options.crewId,
        circleId: crew.circleId,
        participants: crew.members,
        messages: [],
        lastMessageAt: new Date(),
        unreadCount: 0,
      };

      set({ chats: [...chats, newChat] });
      return newChat;
    }

    return null;
  },

  // Persistence
  loadPersistedState: async () => {
    try {
      const [isAuthenticated, isOnboarded, currentUser] = await Promise.all([
        AsyncStorage.getItem('isAuthenticated'),
        AsyncStorage.getItem('isOnboarded'),
        AsyncStorage.getItem('currentUser'),
      ]);

      set({
        isAuthenticated: isAuthenticated ? JSON.parse(isAuthenticated) : false,
        isOnboarded: isOnboarded ? JSON.parse(isOnboarded) : false,
        currentUser: currentUser ? JSON.parse(currentUser) : null,
      });
    } catch (error) {
      console.error('Failed to load persisted state:', error);
    }
  },
}));
