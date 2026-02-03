import React from 'react';
import { View, Text, Pressable, Modal, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { X, Crown, Sparkles, Camera, Calendar, Download, Palette } from 'lucide-react-native';
import { useTheme } from '@/lib/theme-context';
import { useAppStore } from '@/lib/store';

type PaywallModalProps = {
  visible: boolean;
  onClose: () => void;
  feature?: string;
  featureDescription?: string;
};

const premiumFeatures = [
  {
    icon: Sparkles,
    title: 'AI Recap',
    description: 'Highlight reel video + group stats after events',
  },
  {
    icon: Download,
    title: 'HD Downloads',
    description: 'Download all event photos in full quality',
  },
  {
    icon: Camera,
    title: 'Unlimited Photos',
    description: 'No limits on event album storage',
  },
  {
    icon: Palette,
    title: 'Custom Themes',
    description: 'Set custom theme colors for your events',
  },
  {
    icon: Calendar,
    title: 'Edit History',
    description: 'See who changed the itinerary and when',
  },
  {
    icon: Crown,
    title: 'Event Poster',
    description: 'Generate downloadable event posters',
  },
];

export function PaywallModal({ visible, onClose, feature, featureDescription }: PaywallModalProps) {
  const { colors } = useTheme();
  const setSubscription = useAppStore((s) => s.setSubscription);
  const currentUser = useAppStore((s) => s.currentUser);

  const handleSubscribe = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Mock subscription - in real app, this would go through RevenueCat
    if (currentUser) {
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + 1);

      setSubscription({
        userId: currentUser.id,
        isActive: true,
        expiresAt,
      });
    }

    onClose();
  };

  const handleMaybeLater = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
        <View
          className="rounded-t-3xl overflow-hidden"
          style={{ backgroundColor: colors.card, maxHeight: '90%' }}
        >
          {/* Header with gradient */}
          <LinearGradient
            colors={[colors.accent, `${colors.accent}80`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ paddingTop: 24, paddingBottom: 32, paddingHorizontal: 24 }}
          >
            <Pressable
              onPress={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 items-center justify-center"
            >
              <X size={18} color="#fff" />
            </Pressable>

            <View className="items-center">
              <View className="w-16 h-16 rounded-full bg-white/20 items-center justify-center mb-4">
                <Crown size={32} color="#fff" />
              </View>
              <Text className="text-2xl font-bold text-white text-center">
                Unlock Premium
              </Text>
              {feature && (
                <Text className="text-white/80 text-center mt-2">
                  {featureDescription || `${feature} is a premium feature`}
                </Text>
              )}
            </View>
          </LinearGradient>

          <ScrollView className="px-6 pt-6" showsVerticalScrollIndicator={false}>
            {/* Price */}
            <View className="items-center mb-6">
              <View className="flex-row items-baseline">
                <Text className="text-4xl font-bold" style={{ color: colors.text }}>
                  $5
                </Text>
                <Text className="text-lg ml-1" style={{ color: colors.muted }}>
                  /month
                </Text>
              </View>
              <Text className="text-sm mt-1" style={{ color: colors.muted }}>
                Cancel anytime
              </Text>
            </View>

            {/* Features list */}
            <View className="mb-6">
              <Text className="font-semibold text-lg mb-4" style={{ color: colors.text }}>
                Premium includes:
              </Text>
              {premiumFeatures.map((item, index) => (
                <View
                  key={index}
                  className="flex-row items-center py-3 border-b"
                  style={{ borderColor: colors.border }}
                >
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: `${colors.accent}20` }}
                  >
                    <item.icon size={20} color={colors.accent} />
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium" style={{ color: colors.text }}>
                      {item.title}
                    </Text>
                    <Text className="text-sm" style={{ color: colors.muted }}>
                      {item.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* CTA Buttons */}
            <Pressable
              onPress={handleSubscribe}
              className="rounded-xl py-4 items-center mb-3"
              style={{ backgroundColor: colors.accent }}
            >
              <Text className="text-white font-semibold text-lg">
                Unlock Premium — $5/month
              </Text>
            </Pressable>

            <Pressable
              onPress={handleMaybeLater}
              className="py-4 items-center mb-8"
            >
              <Text style={{ color: colors.muted }}>Maybe Later</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// Helper hook to check premium and show paywall
export function usePremiumFeature() {
  const isPremium = useAppStore((s) => s.isPremium);
  const [showPaywall, setShowPaywall] = React.useState(false);
  const [paywallFeature, setPaywallFeature] = React.useState<string | undefined>();
  const [paywallDescription, setPaywallDescription] = React.useState<string | undefined>();

  const checkPremium = (feature?: string, description?: string): boolean => {
    if (isPremium()) {
      return true;
    }
    setPaywallFeature(feature);
    setPaywallDescription(description);
    setShowPaywall(true);
    return false;
  };

  const PaywallComponent = () => (
    <PaywallModal
      visible={showPaywall}
      onClose={() => setShowPaywall(false)}
      feature={paywallFeature}
      featureDescription={paywallDescription}
    />
  );

  return { checkPremium, isPremium: isPremium(), PaywallComponent, showPaywall, setShowPaywall };
}
