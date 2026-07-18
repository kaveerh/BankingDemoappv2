import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../design/theme';
import { Icon, PrimaryButton, Txt } from './ui';

/**
 * Simulated inline biometric prompt. In the payment flow this fires ON the
 * confirm screen — it is a modal overlay, NOT a new navigation destination, so
 * the 4-screen budget (R3) is preserved. On a real device this would be
 * expo-local-authentication; here it's a faithful demo stand-in.
 */
export function BiometricSheet({
  visible,
  title = 'Confirm payment',
  subtitle = 'Verify with Face ID or fingerprint',
  onSuccess,
  onCancel,
}: {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [scanning, setScanning] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) setScanning(false);
  }, [visible]);

  useEffect(() => {
    if (scanning) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(0);
    }
  }, [scanning, pulse]);

  function authenticate() {
    setScanning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setScanning(false);
      onSuccess();
    }, 900);
  }

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={scanning ? undefined : onCancel}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <Animated.View style={[styles.fingerprint, { transform: [{ scale }] }, scanning && { borderColor: colors.brandBright }]}>
            <Icon name={scanning ? 'fingerprint' : 'face-recognition'} size={48} color={scanning ? colors.brandBright : colors.textPrimary} />
          </Animated.View>
          <Txt variant="titleMedium" style={{ marginTop: spacing.lg }}>
            {title}
          </Txt>
          <Txt variant="label" color={colors.textSecondary} style={{ marginTop: spacing.xs, textAlign: 'center' }}>
            {scanning ? 'Authenticating…' : subtitle}
          </Txt>
          <View style={{ height: spacing.xl }} />
          <PrimaryButton label={scanning ? 'Verifying…' : 'Authenticate'} onPress={authenticate} loading={scanning} icon="fingerprint" />
          <View style={{ height: spacing.sm }} />
          <PrimaryButton label="Cancel" variant="ghost" onPress={onCancel} disabled={scanning} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.lg },
  fingerprint: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceHigh,
  },
});
