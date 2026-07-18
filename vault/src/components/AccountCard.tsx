import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { cleanAccountNumber, colors, formatRand, maskAccount, radius, spacing } from '../design/theme';
import { Account } from '../data/types';
import { Icon, Txt } from './ui';

const TYPE_LABEL: Record<Account['type'], string> = {
  cheque: 'Cheque',
  savings: 'Savings',
  credit: 'Credit',
};

/**
 * Account card. Copy places the CLEAN account number (digits only, no leading
 * zeros, no spaces/dashes) on the clipboard — the explicit anti-pattern fix from
 * the spec. Balance can be tapped to hide.
 */
export function AccountCard({
  account,
  hidden,
  onToggleHide,
  onCopied,
  onPress,
  width,
}: {
  account: Account;
  hidden: boolean;
  onToggleHide: () => void;
  onCopied: (clean: string) => void;
  onPress?: () => void;
  width?: number;
}) {
  async function copy() {
    const clean = cleanAccountNumber(account.number);
    await Clipboard.setStringAsync(clean);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onCopied(clean);
  }

  return (
    <Pressable onPress={onPress} style={[styles.card, width ? { width } : { flex: 1 }]}>
      <View style={styles.top}>
        <View>
          <Txt variant="label" color="rgba(255,255,255,0.85)">
            {account.nickname}
          </Txt>
          <Txt variant="caption" color="rgba(255,255,255,0.65)" style={{ marginTop: 2 }}>
            {TYPE_LABEL[account.type]} · {maskAccount(account.number)}
          </Txt>
        </View>
        <Pressable onPress={copy} hitSlop={10} style={styles.copyBtn}>
          <Icon name="content-copy" size={16} color={colors.onBrand} />
          <Txt variant="caption" color={colors.onBrand}>
            Copy
          </Txt>
        </Pressable>
      </View>

      <View style={{ flex: 1 }} />

      <Txt variant="caption" color="rgba(255,255,255,0.7)">
        Available
      </Txt>
      <Pressable onPress={onToggleHide} hitSlop={8} style={styles.balanceRow}>
        <Txt variant="amount" color={colors.onBrand}>
          {hidden ? 'R ••••••' : formatRand(account.availableCents)}
        </Txt>
        <Icon name={hidden ? 'eye-off-outline' : 'eye-outline'} size={20} color="rgba(255,255,255,0.8)" />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 172,
    borderRadius: radius.md,
    padding: spacing.lg,
    backgroundColor: colors.brand,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 2 },
});
