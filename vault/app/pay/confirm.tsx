import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BiometricSheet } from '../../src/components/BiometricSheet';
import { Screen } from '../../src/components/Screen';
import { Card, Divider, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, maskAccount, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

/** P3 — Confirm. Biometric fires ON this screen (no extra destination). */
export default function ConfirmScreen() {
  const params = useLocalSearchParams<{
    benId?: string;
    name?: string;
    bank?: string;
    acct?: string;
    fromId?: string;
    amount?: string;
    theirRef?: string;
    myRef?: string;
    isNew?: string;
    kind?: string;
    save?: string;
  }>();
  const { accounts, makePayment } = useStore();

  const [bioOpen, setBioOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = accounts.find((a) => a.id === params.fromId) ?? accounts[0];
  const amountCents = Number(params.amount ?? 0);

  async function runPayment() {
    setBioOpen(false);
    setLoading(true);
    setError(null);
    const res = await makePayment({
      fromAccountId: from.id,
      beneficiary: { id: params.isNew ? undefined : params.benId, name: params.name ?? '', bank: params.bank ?? '', accountNumber: params.acct ?? '' },
      amountCents,
      theirRef: params.theirRef ?? '',
      myRef: params.myRef ?? '',
      kind: params.kind === 'airtime' ? 'airtime' : 'payment',
      saveBeneficiary: params.save === '1',
    });
    setLoading(false);
    if (res.ok) {
      router.replace({
        pathname: '/pay/success',
        params: { name: params.name, amount: String(amountCents), theirRef: params.theirRef, myRef: params.myRef, from: from.nickname },
      });
    } else {
      setError(
        res.error === 'insufficient-funds'
          ? 'Insufficient funds. Try a smaller amount or another account.'
          : 'Payment could not be completed. Please try again.',
      );
    }
  }

  return (
    <Screen
      title="Confirm payment"
      showBack
      footer={
        <PrimaryButton
          label={error ? 'Retry' : 'Confirm & pay'}
          icon="fingerprint"
          loading={loading}
          onPress={() => setBioOpen(true)}
        />
      }
    >
      <Card>
        <View style={styles.center}>
          <Txt variant="caption" color={colors.textSecondary}>
            Paying
          </Txt>
          <Txt variant="amount" style={{ marginVertical: spacing.xs }}>
            {formatRand(amountCents)}
          </Txt>
          <Txt variant="bodyStrong">to {params.name}</Txt>
        </View>

        <Divider />
        <View style={{ height: spacing.md }} />

        <Row label="From" value={`${from.nickname} · ${maskAccount(from.number)}`} />
        <Row label="To bank" value={params.bank ?? '—'} />
        <Row label="Their reference" value={params.theirRef || '—'} />
        <Row label="My reference" value={params.myRef || '—'} />
        <Row label="When" value="Now" />
        <Row label="Fees" value="R0.00" strong />
      </Card>

      <View style={styles.secureRow}>
        <Icon name="shield-check" size={16} color={colors.success} />
        <Txt variant="caption" color={colors.textSecondary}>
          Confirm with Face ID or fingerprint on this screen
        </Txt>
      </View>

      {error && (
        <Card style={{ borderColor: colors.danger, flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
          <Icon name="alert-circle-outline" size={20} color={colors.danger} />
          <Txt variant="label" color={colors.danger} style={{ flex: 1 }}>
            {error}
          </Txt>
        </Card>
      )}

      <BiometricSheet visible={bioOpen} onSuccess={runPayment} onCancel={() => setBioOpen(false)} />
    </Screen>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <Txt variant="label" color={colors.textSecondary}>
        {label}
      </Txt>
      <Txt variant={strong ? 'bodyStrong' : 'label'} color={strong ? colors.success : colors.textPrimary}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, justifyContent: 'center' },
});
