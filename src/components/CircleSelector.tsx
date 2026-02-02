import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/lib/store';

export function CircleSelector() {
  const [isOpen, setIsOpen] = useState(false);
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
        className="flex-row items-center bg-tribes-card border border-tribes-border rounded-full px-4 py-2"
      >
        <Text className="text-white font-semibold mr-2">
          {selectedCircle ? selectedCircle.name : 'All Circles'}
        </Text>
        <ChevronDown
          size={18}
          color="#fff"
          style={{
            transform: [{ rotate: isOpen ? '180deg' : '0deg' }],
          }}
        />
      </Pressable>

      {isOpen && (
        <View
          className="absolute top-full left-0 mt-2 bg-tribes-card border border-tribes-border rounded-2xl overflow-hidden"
          style={{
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
              className={`flex-row items-center justify-between px-4 py-3 border-b border-tribes-border ${
                !selectedCircleId ? 'bg-tribes-accent/10' : ''
              }`}
            >
              <Text
                className={`${!selectedCircleId ? 'text-tribes-accent' : 'text-white'}`}
              >
                All Circles
              </Text>
              {!selectedCircleId && (
                <Check size={18} color="#FF7B4A" />
              )}
            </Pressable>

            {/* Individual circles */}
            {circles.map((circle, index) => (
              <Pressable
                key={circle.id}
                onPress={() => handleSelect(circle.id)}
                className={`flex-row items-center justify-between px-4 py-3 ${
                  index < circles.length - 1 ? 'border-b border-tribes-border' : ''
                } ${selectedCircleId === circle.id ? 'bg-tribes-accent/10' : ''}`}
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
                    className={`${selectedCircleId === circle.id ? 'text-tribes-accent' : 'text-white'}`}
                    numberOfLines={1}
                  >
                    {circle.name.replace(/[🔥🎓💼]/g, '').trim()}
                  </Text>
                </View>
                {selectedCircleId === circle.id && (
                  <Check size={18} color="#FF7B4A" />
                )}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
