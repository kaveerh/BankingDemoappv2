import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { SuccessCheck } from '../../src/components/SuccessCheck';
import { PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, spacing } from '../../src/design/theme';
import { sharePaymentAdvice } from '../../src/data/documents';

/** P4 — Success. Share Payment Advice (human filename); Done returns Home. */
export default function SuccessScreen() {
  const params = useLocalSearchParams<{ name?: string; amount?: string; theirRef?: string; myRef?: string; from?: string }>();
  const [sharing, setSharing] = useState(false);
  const amountCents = Number(params.amount ?? 0);

  async function share() {
    setSharing(true);
    try {
      await sharePaymentAdvice({
        beneficiary: params.name ?? 'Beneficiary',
        amountCents,
        fromAccount: params.from ?? 'Everyday',
        theirRef: params.theirRef ?? '',
        myRef: params.myRef ?? '',
      });
    } finally {
      setSharing(false);
    }
  }

  function done() {
    router.dismissAll();
    router.replace('/(tabs)');
  }

  return (
    <Screen
      title="Payment sent"
      footer={
        <>
          <PrimaryButton label="Share Payment Advice" icon="file-pdf-box" variant="accent" loading={sharing} onPress={share} />
          <View style={{ height: spacing.sm }} />
          <PrimaryButton label="Done" variant="ghost" onPress={done} />
        </>
      }
    >
      <View style={styles.center}>
        <SuccessCheck />
        <Txt variant="amount" style={{ marginTop: spacing.xl }}>
          {formatRand(amountCents)}
        </Txt>
        <Txt variant="bodyStrong" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>
          paid to {params.name}
        </Txt>
        <Txt variant="caption" color={colors.textMuted} style={{ marginTop: spacing.sm }}>
          {params.theirRef ? `Ref: ${params.theirRef} · ` : ''}Fees R0.00 · Now
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: spacing.xxl, marginTop: spacing.xl },
});
