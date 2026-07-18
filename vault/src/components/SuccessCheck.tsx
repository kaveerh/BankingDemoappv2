import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { colors } from '../design/theme';
import { Icon } from './ui';

/** Lightweight success animation (stands in for the ≤120KB Lottie check). */
export function SuccessCheck({ size = 120 }: { size?: number }) {
  const scale = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Animated.sequence([
      Animated.timing(ring, { toValue: 1, duration: 350, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
    ]).start();
  }, [scale, ring]);

  const ringScale = ring.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });

  return (
    <Animated.View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, transform: [{ scale: ringScale }] }]}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Icon name="check-bold" size={size * 0.5} color={colors.onBrand} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ring: {
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
