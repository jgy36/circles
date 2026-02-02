# Tribes - Private Circle-Based Social App

A private, circle-based social app where users share content only within small friend groups (15-30 people max per circle). No public profiles - you can only see content from people in your shared circles.

## Tech Stack

- **Framework**: Expo SDK 53 with React Native 0.76.7
- **Navigation**: Expo Router (file-based routing)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **State Management**: Zustand with AsyncStorage persistence
- **Animations**: react-native-reanimated
- **Gestures**: react-native-gesture-handler
- **Icons**: lucide-react-native
- **Lists**: @shopify/flash-list
- **Maps**: react-native-maps

## Features

### Authentication & Onboarding
- Phone number authentication flow
- Verification code input
- Profile setup (photo, display name, username)
- Vibe status selection

### Home Feed
- Chronological feed of posts from selected circle
- Stories bar at top with personal and circle stories
- Circle selector dropdown to filter content
- Pull-to-refresh functionality

### Posts & Interactions
- Image posts with captions and location
- Vibe tag badges (colored pills showing current mood)
- Double-tap to react with heart
- Emoji reaction system (one reaction per user)
- Comments modal with text input

### Stories
- Full-screen story viewer
- Progress bars at top
- Tap left/right to navigate
- Long press to pause
- Swipe down to dismiss
- Reply with text message
- Auto-advance after 5 seconds

### Circles & Crews
- Circles: Main friend groups (15-30 people)
- Crews: Smaller subgroups within circles
- Circle/crew group chats
- Member list with quick actions
- Recent activity indicators

### Map View
- Shows friends' real-time locations
- Only shows users with location sharing enabled
- Tap marker to see friend details
- Quick actions (message, view profile)

### User Profiles
- Profile header with avatar and vibe status
- Quick actions (map, message, send vibe)
- Shared circles section
- Posts grid (only from shared circles)

### Messaging
- Group chats for circles and crews
- Direct messages (DMs)
- Real-time message display
- Read receipts

### Settings
- Notifications toggles
- Location sharing settings
- Privacy settings
- Help & FAQ
- Logout

## App Structure

```
src/
  app/
    _layout.tsx          # Root layout with providers
    index.tsx            # Welcome/landing screen
    phone-auth.tsx       # Phone authentication
    verify-code.tsx      # Verification code input
    profile-setup.tsx    # Profile setup flow
    story-viewer.tsx     # Full-screen story viewer
    comments.tsx         # Comments modal
    chat.tsx             # Chat/messaging screen
    user-profile.tsx     # Other user's profile
    settings.tsx         # Settings screens
    circle-members.tsx   # Circle members modal
    (tabs)/
      _layout.tsx        # Tab navigation layout
      index.tsx          # Home feed
      map.tsx            # Map view
      create.tsx         # Post creation
      circles.tsx        # Circles & crews list
      profile.tsx        # Current user profile
  components/
    CircleSelector.tsx   # Dropdown circle picker
    PostCard.tsx         # Feed post component
    StoryAvatar.tsx      # Story avatar with ring
  lib/
    store.ts             # Zustand store
    mock-data.ts         # Mock data for development
    cn.ts                # ClassName utility
```

## Color Palette

- Background: #0C0A09 (neutral-950)
- Cards: #1C1917 (neutral-900)
- Borders: #292524 (neutral-800)
- Muted text: #78716C
- Primary/Accent: #FF7B4A (orange)
- Success: #22C55E
- Warning: #F59E0B
- Error: #EF4444

## Running the App

The app runs automatically on port 8081 through Vibecode. The development server is managed by the platform.

## Mock Data

The app currently uses mock data for demonstration. The mock data includes:
- 6 sample users with avatars and vibe statuses
- 3 circles with different member configurations
- 2 crews (subgroups within circles)
- 5 sample posts with images, captions, and reactions
- 4 stories
- Sample chat conversations

## Future Enhancements

- Supabase integration for real backend
- Real-time updates with subscriptions
- Push notifications
- Media upload to cloud storage
- Voice replies for stories
- Circle/crew creation flow
- Invite system
