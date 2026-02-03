import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/lib/store';
import { useTheme } from '@/lib/theme-context';

export function CircleSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const { colors } = useTheme();
  const circles = useAppStore((s) => s.circles);
  const selectedCircleId = useAppStore((s) => s.selectedCircleId);
  const setSelectedCircleId = useAppStore((s) => s.setSelectedCircleId);

  const selectedCircle = circles.find((c) => c.id === selectedCircleId);

  const handleSelect = (circleId: string | null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCircleId(circleId);
    setIsOpen(false);
  };

  return (
    <View className="relative z-50">
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setIsOpen(!isOpen);
        }}
        className="flex-row items-center rounded-full px-4 py-2"
        style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
      >
        <Text style={{ color: colors.text }} className="font-semibold mr-2">
          {selectedCircle ? selectedCircle.name : 'All Circles'}
        </Text>
        <ChevronDown
          size={18}
          color={colors.text}
          style={{
            transform: [{ rotate: isOpen ? '180deg' : '0deg' }],
          }}
        />
      </Pressable>

      {isOpen && (
        <View
          className="absolute top-full left-0 mt-2 rounded-2xl overflow-hidden"
          style={{
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8,
            minWidth: 180,
          }}
        >
          <ScrollView style={{ maxHeight: 300 }}>
            {/* All Circles option */}
            <Pressable
              onPress={() => handleSelect(null)}
              className="flex-row items-center justify-between px-4 py-3 border-b"
              style={{
                borderColor: colors.border,
                backgroundColor: !selectedCircleId ? `${colors.accent}10` : 'transparent',
              }}
            >
              <Text
                style={{ color: !selectedCircleId ? colors.accent : colors.text }}
              >
                All Circles
              </Text>
              {!selectedCircleId && (
                <Check size={18} color={colors.accent} />
              )}
            </Pressable>

            {/* Individual circles */}
            {circles.map((circle, index) => (
              <Pressable
                key={circle.id}
                onPress={() => handleSelect(circle.id)}
                className="flex-row items-center justify-between px-4 py-3"
                style={{
                  borderBottomWidth: index < circles.length - 1 ? 1 : 0,
                  borderColor: colors.border,
                  backgroundColor: selectedCircleId === circle.id ? `${colors.accent}10` : 'transparent',
                }}
              >
                <View className="flex-row items-center flex-1">
                  <Text className="text-lg mr-2">
                    {circle.name.includes('🔥')
                      ? '🔥'
                      : circle.name.includes('College')
                        ? '🎓'
                        : '💼'}
                  </Text>
                  <Text
                    style={{ color: selectedCircleId === circle.id ? colors.accent : colors.text }}
                    numberOfLines={1}
                  >
                    {circle.name.replace(/[🔥🎓💼]/g, '').trim()}
                  </Text>
                </View>
                {selectedCircleId === circle.id && (
                  <Check size={18} color={colors.accent} />
                )}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
