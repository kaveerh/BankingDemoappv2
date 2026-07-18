import React from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, spacing } from '../design/theme';
import { VaultTopAppBar } from './VaultTopAppBar';
import { IconName } from './ui';

/**
 * Standard screen frame: consistent bg + VaultTopAppBar + a vertical-only body.
 * `scroll` uses a single ScrollView (never nested horizontal scrollers) to honour
 * the "vertical scrolling only" rule (R4).
 */
export function Screen({
  title,
  subtitle,
  showBack,
  action,
  onAction,
  scroll = true,
  children,
  footer,
  contentStyle,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  action?: IconName;
  onAction?: () => void;
  scroll?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
  contentStyle?: ViewStyle;
}) {
  return (
    <View style={styles.root}>
      <VaultTopAppBar title={title} subtitle={subtitle} showBack={showBack} action={action} onAction={onAction} />
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, styles.content, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
