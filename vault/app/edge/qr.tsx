import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BiometricSheet } from '../../src/components/BiometricSheet';
import { Screen } from '../../src/components/Screen';
import { SuccessCheck } from '../../src/components/SuccessCheck';
import { Card, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

const MOCK_MERCHANTS = [
  { name: 'Kauai Sea Point', amountCents: 8900, ref: 'Table 12' },
  { name: 'SnapScan · Corner Cafe', amountCents: 4550, ref: 'Order 88' },
  { name: 'Zapper · The Bookshop', amountCents: 24900, ref: 'Invoice' },
];

type Phase = 'scanning' | 'review' | 'done' | 'invalid';

/** FR-14 QR pay — scan → confirm (inline biometric) → success (3 states). */
export default function QrPay() {
  const { makePayment, accounts } = useStore();
  const [phase, setPhase] = useState<Phase>('scanning');
  const [merchant, setMerchant] = useState(MOCK_MERCHANTS[0]);
  const [bioOpen, setBioOpen] = useState(false);

  function scanValid() {
    setMerchant(MOCK_MERCHANTS[Math.floor(Math.random() * MOCK_MERCHANTS.length)]);
    setPhase('review');
  }

  async function pay() {
    setBioOpen(false);
    const res = await makePayment({
      fromAccountId: accounts.find((a) => a.primary)!.id,
      beneficiary: { name: merchant.name, bank: 'Merchant', accountNumber: '0000' },
      amountCents: merchant.amountCents,
      theirRef: merchant.ref,
      myRef: merchant.name,
    });
    if (res.ok) setPhase('done');
  }

  if (phase === 'done') {
    return (
      <Screen title="Paid" footer={<PrimaryButton label="Done" onPress={() => router.replace('/(tabs)')} />}>
        <View style={styles.center}>
          <SuccessCheck />
          <Txt variant="amount" style={{ marginTop: spacing.xl }}>
            {formatRand(merchant.amountCents)}
          </Txt>
          <Txt variant="bodyStrong" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>
            paid to {merchant.name}
          </Txt>
        </View>
      </Screen>
    );
  }

  if (phase === 'review') {
    return (
      <Screen
        title="Confirm QR payment"
        showBack
        footer={<PrimaryButton label="Pay with Face ID" icon="fingerprint" onPress={() => setBioOpen(true)} />}
      >
        <Card>
          <View style={styles.center}>
            <View style={styles.merchantIcon}>
              <Icon name="storefront-outline" size={28} color={colors.brandBright} />
            </View>
            <Txt variant="bodyStrong" style={{ marginTop: spacing.sm }}>
              {merchant.name}
            </Txt>
            <Txt variant="amount" style={{ marginVertical: spacing.sm }}>
              {formatRand(merchant.amountCents)}
            </Txt>
            <Txt variant="caption" color={colors.textSecondary}>
              Ref: {merchant.ref} · Fees R0.00
            </Txt>
          </View>
        </Card>
        <BiometricSheet visible={bioOpen} title="Confirm QR payment" onSuccess={pay} onCancel={() => setBioOpen(false)} />
      </Screen>
    );
  }

  return (
    <Screen title="Scan to pay" showBack scroll={false}>
      <View style={styles.viewport}>
        <View style={styles.frame}>
          <Icon name="qrcode-scan" size={72} color="rgba(255,255,255,0.4)" />
        </View>
        <Txt variant="label" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: spacing.lg }}>
          Point at a SnapScan / Zapper QR code
        </Txt>
      </View>
      <View style={{ gap: spacing.sm }}>
        <PrimaryButton label="Simulate valid scan" icon="qrcode" onPress={scanValid} />
        <PrimaryButton label="Simulate invalid QR" variant="ghost" onPress={() => setPhase('invalid')} />
      </View>
      {phase === 'invalid' && (
        <View style={styles.errorRow}>
          <Icon name="alert-circle-outline" size={18} color={colors.danger} />
          <Txt variant="caption" color={colors.danger}>
            That QR code isn't a valid payment code. Try again.
          </Txt>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: spacing.lg },
  viewport: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: {
    width: 240,
    height: 240,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.brandBright,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantIcon: { width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.surfaceHigh, alignItems: 'center', justifyContent: 'center' },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, justifyContent: 'center', marginTop: spacing.sm },
});
