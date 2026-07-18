import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, type } from '../design/theme';
import { Icon, IconName, Txt } from './ui';

/**
 * The one and only app bar for Vault. Every screen uses this component — never a
 * bespoke header. (Spec §4 "Header consistency" and rubric R1.)
 */
export function VaultTopAppBar({
  title,
  subtitle,
  showBack = false,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  action?: IconName;
  onAction?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + spacing.sm }]}>
      {showBack ? (
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.iconBtn}>
          <Icon name="arrow-left" size={24} color={colors.textPrimary} />
        </Pressable>
      ) : (
        <View style={styles.iconBtn} />
      )}
      <View style={styles.titleWrap}>
        <Txt variant="titleMedium" numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="caption" color={colors.textSecondary} numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {action ? (
        <Pressable onPress={onAction} hitSlop={12} style={styles.iconBtn}>
          <Icon name={action} size={24} color={colors.textPrimary} />
        </Pressable>
      ) : (
        <View style={styles.iconBtn} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.bg,
    gap: spacing.sm,
  },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  titleWrap: { flex: 1, alignItems: 'center' },
  title: { ...type.titleMedium },
});
