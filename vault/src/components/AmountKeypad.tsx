import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing, type } from '../design/theme';
import { Icon, Txt } from './ui';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];

/**
 * On-screen amount keypad. Works on cents-as-string entry so there is never a
 * floating-point rounding surprise. Vertical only, big 48dp+ touch targets.
 */
export function AmountKeypad({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  function press(k: string) {
    Haptics.selectionAsync().catch(() => {});
    if (k === 'del') {
      onChange(value.slice(0, -1));
      return;
    }
    if (k === '.') {
      if (value.includes('.')) return;
      onChange(value === '' ? '0.' : value + '.');
      return;
    }
    // limit to 2 decimals
    if (value.includes('.') && value.split('.')[1]?.length >= 2) return;
    if (value === '0' && k !== '.') {
      onChange(k);
      return;
    }
    onChange(value + k);
  }

  return (
    <View style={styles.pad}>
      {KEYS.map((k) => (
        <Pressable key={k} onPress={() => press(k)} style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}>
          {k === 'del' ? (
            <Icon name="backspace-outline" size={24} color={colors.textPrimary} />
          ) : (
            <Txt style={styles.keyText}>{k}</Txt>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  key: {
    width: '33.333%',
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  keyPressed: { backgroundColor: colors.surfaceHigh },
  keyText: { ...type.titleLarge, color: colors.textPrimary, fontSize: 26 },
});
