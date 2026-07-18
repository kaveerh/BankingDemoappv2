import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, PrimaryButton, Txt } from '../src/components/ui';
import { colors, radius, spacing } from '../src/design/theme';

const PIN_LENGTH = 4;
const DEMO_PIN = '1234';
const MAX_ATTEMPTS = 5;

/**
 * FR-01 Login: biometric-first with PIN fallback and 5-attempt lockout.
 * Biometric is simulated (Face ID / fingerprint) for the demo build.
 */
export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'biometric' | 'pin'>('biometric');
  const [pin, setPin] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  const lockedOut = attempts >= MAX_ATTEMPTS;

  function enter() {
    router.replace('/(tabs)');
  }

  function scan() {
    if (lockedOut) return;
    setScanning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      enter();
    }, 900);
  }

  function pressKey(k: string) {
    if (lockedOut) return;
    Haptics.selectionAsync().catch(() => {});
    if (k === 'del') {
      setPin((p) => p.slice(0, -1));
      return;
    }
    const next = (pin + k).slice(0, PIN_LENGTH);
    setPin(next);
    if (next.length === PIN_LENGTH) {
      setTimeout(() => {
        if (next === DEMO_PIN) {
          enter();
        } else {
          const a = attempts + 1;
          setAttempts(a);
          setError(a >= MAX_ATTEMPTS ? 'Too many attempts. Try again later.' : `Incorrect PIN. ${MAX_ATTEMPTS - a} attempts left.`);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
          setPin('');
        }
      }, 120);
    }
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.lg }]}>
      <View style={styles.brandBlock}>
        <View style={styles.logo}>
          <Icon name="shield-lock" size={40} color={colors.onBrand} />
        </View>
        <Txt variant="titleLarge" style={{ marginTop: spacing.lg }}>
          Vault
        </Txt>
        <Txt variant="label" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>
          Welcome back, Thandi
        </Txt>
      </View>

      {mode === 'biometric' ? (
        <View style={styles.center}>
          <Pressable onPress={scan} disabled={lockedOut} style={[styles.bioCircle, scanning && { borderColor: colors.brandBright }]}>
            <Icon name="fingerprint" size={64} color={scanning ? colors.brandBright : colors.textPrimary} />
          </Pressable>
          <Txt variant="label" color={colors.textSecondary} style={{ marginTop: spacing.lg }}>
            {scanning ? 'Authenticating…' : 'Tap to sign in with biometrics'}
          </Txt>
        </View>
      ) : (
        <View style={styles.center}>
          <View style={styles.dots}>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <View key={i} style={[styles.dot, i < pin.length && styles.dotFilled]} />
            ))}
          </View>
          {error ? (
            <Txt variant="caption" color={colors.danger} style={{ marginTop: spacing.md }}>
              {error}
            </Txt>
          ) : (
            <Txt variant="caption" color={colors.textSecondary} style={{ marginTop: spacing.md }}>
              Enter your 4-digit PIN (demo: 1234)
            </Txt>
          )}
          <View style={styles.keypad}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k, i) => (
              <Pressable
                key={i}
                disabled={k === ''}
                onPress={() => k && pressKey(k)}
                style={({ pressed }) => [styles.key, k === '' && { opacity: 0 }, pressed && styles.keyPressed]}
              >
                {k === 'del' ? <Icon name="backspace-outline" size={26} color={colors.textPrimary} /> : <Txt variant="titleLarge">{k}</Txt>}
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <PrimaryButton
          label={mode === 'biometric' ? 'Use PIN instead' : 'Use biometrics'}
          variant="ghost"
          icon={mode === 'biometric' ? 'dialpad' : 'fingerprint'}
          onPress={() => {
            setError(null);
            setPin('');
            setMode((m) => (m === 'biometric' ? 'pin' : 'biometric'));
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.xl },
  brandBlock: { alignItems: 'center' },
  logo: {
    width: 76,
    height: 76,
    borderRadius: radius.lg,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bioCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: { flexDirection: 'row', gap: spacing.md },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.border },
  dotFilled: { backgroundColor: colors.brandBright, borderColor: colors.brandBright },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', width: 260, marginTop: spacing.xl },
  key: { width: '33.333%', height: 68, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  keyPressed: { backgroundColor: colors.surfaceHigh },
  footer: { alignItems: 'center' },
});
