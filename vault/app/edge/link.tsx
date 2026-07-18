import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AmountKeypad } from '../../src/components/AmountKeypad';
import { Screen } from '../../src/components/Screen';
import { useSnackbar } from '../../src/components/Snackbar';
import { Card, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';
import { PaymentLink } from '../../src/data/types';

/** FR-15 Payment links — generate a shareable request link (2 states: create → share). */
export default function PaymentLinkScreen() {
  const { createPaymentLink } = useStore();
  const snackbar = useSnackbar();
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [link, setLink] = useState<PaymentLink | null>(null);

  const amountCents = Math.round(parseFloat(amount || '0') * 100);
  const valid = amountCents > 0 && reference.trim().length > 0;

  function create() {
    const l = createPaymentLink(amountCents, reference.trim());
    setLink(l);
  }

  async function copy() {
    if (!link) return;
    await Clipboard.setStringAsync(link.url);
    snackbar.show('Link copied — ready to paste.');
  }

  async function share() {
    if (!link) return;
    if (await Sharing.isAvailableAsync()) {
      // Sharing a URL string isn't supported everywhere; fall back to clipboard.
      await Clipboard.setStringAsync(link.url);
      snackbar.show('Link copied — paste it anywhere to share.');
    } else {
      await copy();
    }
  }

  if (link) {
    return (
      <Screen
        title="Payment link ready"
        showBack
        footer={
          <>
            <PrimaryButton label="Share link" icon="share-variant" variant="accent" onPress={share} />
            <View style={{ height: spacing.sm }} />
            <PrimaryButton label="Done" variant="ghost" onPress={() => router.replace('/(tabs)')} />
          </>
        }
      >
        <Card style={{ alignItems: 'center', gap: spacing.sm }}>
          <View style={styles.linkIcon}>
            <Icon name="link-variant" size={28} color={colors.accent} />
          </View>
          <Txt variant="amount">{formatRand(link.amountCents)}</Txt>
          <Txt variant="bodyStrong" color={colors.textSecondary}>
            {link.reference}
          </Txt>
        </Card>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Txt variant="label" color={colors.brandBright} style={{ flex: 1 }} numberOfLines={1}>
            {link.url}
          </Txt>
          <PrimaryButton label="Copy" variant="ghost" onPress={copy} />
        </Card>
        <Txt variant="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
          Status updates to “Paid” in your Inbox once the sender pays.
        </Txt>
      </Screen>
    );
  }

  return (
    <Screen title="Request money" showBack footer={<PrimaryButton label="Create link" icon="link-plus" onPress={create} disabled={!valid} />}>
      <Card>
        <Txt variant="caption" color={colors.textSecondary}>
          What's it for?
        </Txt>
        <TextInput
          value={reference}
          onChangeText={setReference}
          placeholder="e.g. Concert ticket"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
      </Card>
      <View style={{ alignItems: 'center', paddingVertical: spacing.sm }}>
        <Txt variant="amount" color={amountCents > 0 ? colors.textPrimary : colors.textMuted}>
          {amount === '' ? 'R0.00' : formatRand(amountCents)}
        </Txt>
      </View>
      <AmountKeypad value={amount} onChange={setAmount} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { marginTop: 4, borderBottomWidth: 1, borderBottomColor: colors.border, color: colors.textPrimary, fontSize: 16, paddingVertical: 8 },
  linkIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.surfaceHigh, alignItems: 'center', justifyContent: 'center' },
});
