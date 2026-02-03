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

// Subscription Types
export type Subscription = {
  userId: string;
  isActive: boolean;
  expiresAt: Date | null;
};

// Event Types
export type EventRole = {
  userId: string;
  user: User;
  role: 'photographer' | 'cameraman' | 'mvp' | 'energy' | 'ghost';
  roleEmoji: string;
  roleTitle: string;
  stat?: string;
};

export type ItineraryItem = {
  id: string;
  title: string;
  scheduledTime: Date;
  location?: string;
  status: 'upcoming' | 'active' | 'done';
  createdBy: string;
  updatedBy?: string;
  updatedAt?: Date;
};

export type EventPost = {
  id: string;
  userId: string;
  user: User;
  eventId: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  location?: string;
  reactions: Reaction[];
  createdAt: Date;
};

export type EventPin = {
  id: string;
  userId: string;
  user: User;
  eventId: string;
  latitude: number;
  longitude: number;
  label: string;
  type: 'location' | 'ontheway';
  createdAt: Date;
};

export type CircleEvent = {
  id: string;
  circleId: string;
  circle: Circle;
  title: string;
  description?: string;
  creatorId: string;
  creator: User;
  status: 'active' | 'ended' | 'archived';
  participants: User[];
  posts: EventPost[];
  pins: EventPin[];
  itinerary: ItineraryItem[];
  messages: Message[];
  roles?: EventRole[];
  recapGenerated: boolean;
  recapVideoUrl?: string;
  themeColor?: string;
  backgroundImageUrl?: string;
  createdAt: Date;
  endedAt?: Date;
};

// Store State
interface AppState {
  // Auth
  isAuthenticated: boolean;
  isOnboarded: boolean;
  currentUser: User | null;

  // Subscription
  subscription: Subscription | null;

  // Circles & Crews
  circles: Circle[];
  crews: Crew[];
  selectedCircleId: string | null;

  // Feed
  posts: Post[];
  stories: Story[];

  // Chats
  chats: Chat[];

  // Events
  events: CircleEvent[];

  // Auth Actions
  setAuthenticated: (value: boolean) => void;
  setOnboarded: (value: boolean) => void;
  setCurrentUser: (user: User | null) => void;
  setSelectedCircleId: (id: string | null) => void;
  setCircles: (circles: Circle[]) => void;
  setCrews: (crews: Crew[]) => void;
  setPosts: (posts: Post[]) => void;
  setStories: (stories: Story[]) => void;
  setChats: (chats: Chat[]) => void;

  // Subscription Actions
  setSubscription: (subscription: Subscription | null) => void;
  isPremium: () => boolean;

  // Event Actions
  setEvents: (events: CircleEvent[]) => void;
  createEvent: (circleId: string, title: string, description?: string) => CircleEvent | null;
  endEvent: (eventId: string) => void;
  joinEvent: (eventId: string) => void;
  leaveEvent: (eventId: string) => void;
  getActiveEventForCircle: (circleId: string) => CircleEvent | null;
  addEventPost: (eventId: string, mediaUrl: string, mediaType: 'image' | 'video', caption?: string, location?: string) => void;
  addEventReaction: (eventId: string, postId: string, emoji: string) => void;
  removeEventReaction: (eventId: string, postId: string) => void;
  addEventPin: (eventId: string, latitude: number, longitude: number, label: string, type: 'location' | 'ontheway') => void;
  removeEventPin: (eventId: string, pinId: string) => void;
  addItineraryItem: (eventId: string, title: string, scheduledTime: Date, location?: string) => void;
  updateItineraryItem: (eventId: string, itemId: string, updates: Partial<ItineraryItem>) => void;
  deleteItineraryItem: (eventId: string, itemId: string) => void;
  sendEventMessage: (eventId: string, text: string) => void;
  computeEventRoles: (eventId: string) => EventRole[];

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
  subscription: null,
  circles: [],
  crews: [],
  selectedCircleId: null,
  posts: [],
  stories: [],
  chats: [],
  events: [],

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

  // Subscription actions
  setSubscription: (subscription) => {
    set({ subscription });
    if (subscription) {
      AsyncStorage.setItem('subscription', JSON.stringify(subscription));
    } else {
      AsyncStorage.removeItem('subscription');
    }
  },

  isPremium: () => {
    const { subscription } = get();
    if (!subscription) return false;
    if (!subscription.isActive) return false;
    if (subscription.expiresAt && new Date(subscription.expiresAt) < new Date()) return false;
    return true;
  },

  // Event actions
  setEvents: (events) => set({ events }),

  createEvent: (circleId, title, description) => {
    const { events, circles, currentUser } = get();
    if (!currentUser) return null;

    const circle = circles.find((c) => c.id === circleId);
    if (!circle) return null;

    // Check if there's already an active event for this circle
    const existingActive = events.find((e) => e.circleId === circleId && e.status === 'active');
    if (existingActive) return null;

    const newEvent: CircleEvent = {
      id: `event-${Date.now()}`,
      circleId,
      circle,
      title,
      description,
      creatorId: currentUser.id,
      creator: currentUser,
      status: 'active',
      participants: [currentUser],
      posts: [],
      pins: [],
      itinerary: [],
      messages: [],
      recapGenerated: false,
      createdAt: new Date(),
    };

    set({ events: [...events, newEvent] });
    return newEvent;
  },

  endEvent: (eventId) => {
    const { events } = get();
    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        const roles = get().computeEventRoles(eventId);
        return {
          ...event,
          status: 'ended' as const,
          endedAt: new Date(),
          roles,
        };
      }),
    });
  },

  joinEvent: (eventId) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        if (event.participants.some((p) => p.id === currentUser.id)) return event;
        return {
          ...event,
          participants: [...event.participants, currentUser],
        };
      }),
    });
  },

  leaveEvent: (eventId) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          participants: event.participants.filter((p) => p.id !== currentUser.id),
        };
      }),
    });
  },

  getActiveEventForCircle: (circleId) => {
    const { events } = get();
    return events.find((e) => e.circleId === circleId && e.status === 'active') || null;
  },

  addEventPost: (eventId, mediaUrl, mediaType, caption, location) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    const newPost: EventPost = {
      id: `event-post-${Date.now()}`,
      userId: currentUser.id,
      user: currentUser,
      eventId,
      mediaUrl,
      mediaType,
      caption,
      location,
      reactions: [],
      createdAt: new Date(),
    };

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          posts: [...event.posts, newPost],
        };
      }),
    });
  },

  addEventReaction: (eventId, postId, emoji) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          posts: event.posts.map((post) => {
            if (post.id !== postId) return post;
            const filteredReactions = post.reactions.filter((r) => r.userId !== currentUser.id);
            return {
              ...post,
              reactions: [...filteredReactions, { userId: currentUser.id, emoji, createdAt: new Date() }],
            };
          }),
        };
      }),
    });
  },

  removeEventReaction: (eventId, postId) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          posts: event.posts.map((post) => {
            if (post.id !== postId) return post;
            return {
              ...post,
              reactions: post.reactions.filter((r) => r.userId !== currentUser.id),
            };
          }),
        };
      }),
    });
  },

  addEventPin: (eventId, latitude, longitude, label, type) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    const newPin: EventPin = {
      id: `pin-${Date.now()}`,
      userId: currentUser.id,
      user: currentUser,
      eventId,
      latitude,
      longitude,
      label,
      type,
      createdAt: new Date(),
    };

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          pins: [...event.pins, newPin],
        };
      }),
    });
  },

  removeEventPin: (eventId, pinId) => {
    const { events } = get();
    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          pins: event.pins.filter((p) => p.id !== pinId),
        };
      }),
    });
  },

  addItineraryItem: (eventId, title, scheduledTime, location) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    const newItem: ItineraryItem = {
      id: `itinerary-${Date.now()}`,
      title,
      scheduledTime,
      location,
      status: 'upcoming',
      createdBy: currentUser.id,
    };

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          itinerary: [...event.itinerary, newItem].sort(
            (a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime()
          ),
        };
      }),
    });
  },

  updateItineraryItem: (eventId, itemId, updates) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          itinerary: event.itinerary.map((item) => {
            if (item.id !== itemId) return item;
            return {
              ...item,
              ...updates,
              updatedBy: currentUser.id,
              updatedAt: new Date(),
            };
          }),
        };
      }),
    });
  },

  deleteItineraryItem: (eventId, itemId) => {
    const { events } = get();
    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          itinerary: event.itinerary.filter((item) => item.id !== itemId),
        };
      }),
    });
  },

  sendEventMessage: (eventId, text) => {
    const { events, currentUser } = get();
    if (!currentUser) return;

    const newMessage: Message = {
      id: `event-msg-${Date.now()}`,
      senderId: currentUser.id,
      sender: currentUser,
      text,
      createdAt: new Date(),
      readBy: [currentUser.id],
    };

    set({
      events: events.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          messages: [...event.messages, newMessage],
        };
      }),
    });
  },

  computeEventRoles: (eventId) => {
    const { events } = get();
    const event = events.find((e) => e.id === eventId);
    if (!event) return [];

    const roles: EventRole[] = [];
    const eventStart = new Date(event.createdAt);
    const twoHoursAfterStart = new Date(eventStart.getTime() + 2 * 60 * 60 * 1000);

    // Count photos and videos per user
    const photoCount: Record<string, number> = {};
    const videoCount: Record<string, number> = {};
    const reactionCount: Record<string, number> = {};
    const earlyPostCount: Record<string, number> = {};
    const posters = new Set<string>();

    event.posts.forEach((post) => {
      posters.add(post.userId);
      if (post.mediaType === 'image') {
        photoCount[post.userId] = (photoCount[post.userId] || 0) + 1;
      } else {
        videoCount[post.userId] = (videoCount[post.userId] || 0) + 1;
      }
      reactionCount[post.userId] = (reactionCount[post.userId] || 0) + post.reactions.length;
      if (new Date(post.createdAt) <= twoHoursAfterStart) {
        earlyPostCount[post.userId] = (earlyPostCount[post.userId] || 0) + 1;
      }
    });

    // Find photographer (most photos)
    const photographerEntry = Object.entries(photoCount).sort((a, b) => b[1] - a[1])[0];
    if (photographerEntry && photographerEntry[1] > 0) {
      const user = event.participants.find((p) => p.id === photographerEntry[0]);
      if (user) {
        roles.push({
          userId: user.id,
          user,
          role: 'photographer',
          roleEmoji: '📸',
          roleTitle: 'Photographer',
          stat: `${photographerEntry[1]} photos`,
        });
      }
    }

    // Find cameraman (most videos)
    const cameramanEntry = Object.entries(videoCount).sort((a, b) => b[1] - a[1])[0];
    if (cameramanEntry && cameramanEntry[1] > 0) {
      const user = event.participants.find((p) => p.id === cameramanEntry[0]);
      if (user) {
        roles.push({
          userId: user.id,
          user,
          role: 'cameraman',
          roleEmoji: '🎥',
          roleTitle: 'Cameraman',
          stat: `${cameramanEntry[1]} videos`,
        });
      }
    }

    // Find MVP (most reactions)
    const mvpEntry = Object.entries(reactionCount).sort((a, b) => b[1] - a[1])[0];
    if (mvpEntry && mvpEntry[1] > 0) {
      const user = event.participants.find((p) => p.id === mvpEntry[0]);
      if (user) {
        roles.push({
          userId: user.id,
          user,
          role: 'mvp',
          roleEmoji: '😂',
          roleTitle: 'MVP',
          stat: `${mvpEntry[1]} reactions`,
        });
      }
    }

    // Find energy (most posts in first 2 hours)
    const energyEntry = Object.entries(earlyPostCount).sort((a, b) => b[1] - a[1])[0];
    if (energyEntry && energyEntry[1] > 0) {
      const user = event.participants.find((p) => p.id === energyEntry[0]);
      if (user) {
        roles.push({
          userId: user.id,
          user,
          role: 'energy',
          roleEmoji: '🕺',
          roleTitle: 'Energy',
          stat: `${energyEntry[1]} early posts`,
        });
      }
    }

    // Find ghosts (participants who posted nothing)
    event.participants.forEach((participant) => {
      if (!posters.has(participant.id)) {
        roles.push({
          userId: participant.id,
          user: participant,
          role: 'ghost',
          roleEmoji: '💤',
          roleTitle: 'Ghost',
        });
      }
    });

    return roles;
  },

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
