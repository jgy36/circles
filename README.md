# Circlez - Private Circle-Based Social App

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

### Premium Subscription ($5/month)
- Unlock premium features with RevenueCat integration
- Premium features include:
  - AI Recap (highlight reel video + group stats after events)
  - HD Downloads from Event Albums
  - Unlimited photos in Event Albums (free limited to 20)
  - Custom event theme colors
  - Itinerary edit history
  - Downloadable Event Posters

### Event Mode (NEW)
- Start events for any circle (trips, parties, hangouts)
- Active event banner appears on home feed
- Only one active event per circle at a time

#### Event Timeline
- Shared photo/video stream for all event posts
- Chronological timeline with time markers
- Add photos/videos with captions
- React to posts with emojis

#### Event Map
- Real-time participant locations
- Drop pins with labels ("We're here", "On the way")
- Different marker styles for location vs on-the-way pins

#### Event Itinerary & Chat
- Collaborative schedule/plan
- Add, edit, reorder itinerary items
- Items show: title, time, location, status
- Auto-advance status based on time
- Event group chat integrated

#### Event Roles (after event ends)
- 📸 Photographer — most photos
- 🎥 Cameraman — most videos
- 😂 MVP — most reactions received
- 🕺 Energy — most posts in first 2 hours
- 💤 Ghost — no posts during event

#### AI Recap (Premium)
- Highlight reel video
- Best photos grid
- Group stats cards
- Shareable recap

#### Event Album
- All photos/videos from event
- Filter by person
- Download to camera roll
- Free: 20 photos, Premium: unlimited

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
    start-event.tsx      # Start new event screen
    event-mode.tsx       # Event Mode main screen with tabs
    event-roles.tsx      # Event roles display after ending
    event-recap.tsx      # AI Recap screen (premium)
    event-album.tsx      # Event photo album
    past-events.tsx      # Past events list
    (tabs)/
      _layout.tsx        # Tab navigation layout
      index.tsx          # Home feed (with event banner)
      map.tsx            # Map view (with user pin)
      create.tsx         # Post/Story creation
      circles.tsx        # Circles & crews list (color-coded)
      profile.tsx        # Current user profile (redesigned)
  components/
    CircleSelector.tsx   # Dropdown circle picker
    PostCard.tsx         # Feed post component (improved reactions)
    StoryAvatar.tsx      # Story avatar with ring
    PaywallModal.tsx     # Premium subscription paywall
    event/
      EventTimeline.tsx  # Event timeline/feed tab
      EventMap.tsx       # Event map tab
      EventItinerary.tsx # Event itinerary & chat tab
  lib/
    store.ts             # Zustand store (with events & subscription)
    mock-data.ts         # Mock data for development
    cn.ts                # ClassName utility
    theme-context.tsx    # Theme provider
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

- **Premium Subscription System**: $5/month subscription with paywall modal
- **Event Mode**: Full event system with timeline, map, itinerary, and chat
- **Event Roles**: Fun roles assigned when events end (Photographer, Cameraman, MVP, Energy, Ghost)
- **AI Recap**: Premium feature with highlight reel and stats
- **Event Album**: Photo gallery with filtering and downloads
- **Start Event**: Launch events from home feed for any circle
- **Active Event Banner**: Shows on home feed when circle has active event
- **No Self-Reactions**: You can no longer react to your own posts
- **Preferred Emoji Display**: The reaction button shows your preferred emoji instead of a plus icon
- **Auto-Zoom on Map**: Tapping "See on Map" from a user profile automatically zooms to their location
- **Map Button Spacing**: Better spacing between the Message/Profile buttons and the tab bar on map
- **Global Theme Support**: Theme selection in Settings now applies to ALL screens in the app
- **See Who Reacted**: Tap reaction counts on posts to see Instagram-style modal showing all users who reacted
- **Improved Keyboard Handling**: KeyboardAvoidingView properly implemented across all screens with text inputs (chat, comments, event modals, etc.) to prevent keyboard from covering input fields

## Future Enhancements

- RevenueCat integration for real payments
- Supabase integration for real backend
- Real-time updates with subscriptions
- Push notifications
- Media upload to cloud storage
- Voice replies for stories
- Circle/crew creation flow
- Invite system
