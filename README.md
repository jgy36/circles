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
- Notification bell to view notifications
- Pull-to-refresh functionality

### Posts & Interactions
- Image posts with captions and location
- Vibe tag badges (colored pills showing current mood)
- Double-tap to react with heart
- Improved emoji reaction picker with grid layout
- Quick reaction counts inline with tap to toggle
- Comments modal with text input

### Stories
- Full-screen story viewer
- Progress bars at top
- Tap left/right to navigate
- Long press to pause
- Swipe down to dismiss
- Reply with text message
- Auto-advance after 5 seconds
- Story audience options: Personal, Circle, or Crew

### Create Posts & Stories
- Modern redesigned create screen
- Toggle between Post and Story modes
- For Posts: Select circle, add caption, add vibe tag
- For Stories: Choose audience (Personal/Circle/Crew)
- Posts and stories now actually save to the feed

### Circles & Crews
- Circles: Main friend groups (15-30 people)
- Crews: Smaller subgroups within circles
- Circle/crew group chats
- Color-coded message types (Orange for Circles, Cyan for Crews, Green for DMs)
- Member list with quick actions
- Recent activity indicators

### Map View
- Shows friends' real-time locations
- Current user shown with green pin labeled "You"
- Friends shown with orange pins
- Tap marker to see friend details
- Quick actions (message, view profile)

### User Profiles
- Customizable background picture (larger, more visible)
- Profile header with avatar and vibe status
- Three compact quick action buttons: Map, Edit, Vibe
- Edit profile pre-fills existing data
- Vibe picker modal to change status
- Shared circles section
- Posts grid (only from shared circles)

### Messaging
- Group chats for circles and crews
- Direct messages (DMs)
- Color differentiation by chat type
- Real-time message display
- Read receipts

### Notifications
- Dedicated notifications screen
- Grouped by Today, Yesterday, This Week, Earlier
- Reaction and comment notifications
- Circle invite notifications
- Visual indicators for unread

### Settings
- Appearance/Theme settings (Dark, Light, Sunset, Ocean, Forest)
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
    profile-setup.tsx    # Profile setup flow (with edit mode)
    story-viewer.tsx     # Full-screen story viewer
    comments.tsx         # Comments modal
    chat.tsx             # Chat/messaging screen
    user-profile.tsx     # Other user's profile
    settings.tsx         # Settings screens (with appearance)
    circle-members.tsx   # Circle members modal
    notifications.tsx    # Notifications screen
    (tabs)/
      _layout.tsx        # Tab navigation layout
      index.tsx          # Home feed
      map.tsx            # Map view (with user pin)
      create.tsx         # Post/Story creation
      circles.tsx        # Circles & crews list (color-coded)
      profile.tsx        # Current user profile (redesigned)
  components/
    CircleSelector.tsx   # Dropdown circle picker
    PostCard.tsx         # Feed post component (improved reactions)
    StoryAvatar.tsx      # Story avatar with ring
  lib/
    store.ts             # Zustand store
    mock-data.ts         # Mock data for development
    cn.ts                # ClassName utility
```

## Color Palette

### Default Dark Theme
- Background: #0C0A09 (neutral-950)
- Cards: #1C1917 (neutral-900)
- Borders: #292524 (neutral-800)
- Muted text: #78716C
- Primary/Accent: #FF7B4A (orange)
- Success: #22C55E
- Warning: #F59E0B
- Error: #EF4444

### Chat Type Colors
- Circles: #FF7B4A (Orange)
- Crews: #00D4FF (Cyan)
- DMs: #4ADE80 (Green)

### Additional Themes (in Settings)
- Light: White background with orange accent
- Sunset: Purple/pink tones
- Ocean: Deep blue tones with cyan accent
- Forest: Green tones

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

## Recent Updates

- **No Self-Reactions**: You can no longer react to your own posts
- **Preferred Emoji Display**: The reaction button shows your preferred emoji instead of a plus icon
- **Auto-Zoom on Map**: Tapping "See on Map" from a user profile automatically zooms to their location
- **Map Button Spacing**: Better spacing between the Message/Profile buttons and the tab bar on map
- **Global Theme Support**: Theme selection in Settings now applies to ALL screens in the app (home feed, messages, map, profiles, create, chat, comments, notifications, circle members, etc.)
- **See Who Reacted**: Tap reaction counts on posts to see Instagram-style modal showing all users who reacted with their avatars, names, and emoji used
- Profile screen: Larger background picture, 3 compact action buttons
- Edit profile: Pre-fills existing user data
- Create screen: Redesigned with story audience options
- Posts/Stories: Now actually save to feed and profile
- Messages: Color-coded by type (Circles/Crews/DMs)
- Map: Shows current user's pin with green styling
- Notifications: New dedicated screen with grouped notifications
- Reactions: Improved picker with grid layout and animations
- Settings: Added appearance/theme selection

## Future Enhancements

- Supabase integration for real backend
- Real-time updates with subscriptions
- Push notifications
- Media upload to cloud storage
- Voice replies for stories
- Circle/crew creation flow
- Invite system
