import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { Card, Divider, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, spacing } from '../../src/design/theme';
import { sharePaymentAdvice } from '../../src/data/documents';
import { useStore } from '../../src/data/store';

export default function TxnDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { transactions, accounts, beneficiaries } = useStore();
  const txn = transactions.find((t) => t.id === id);
  const [sharing, setSharing] = useState(false);

  if (!txn) {
    return (
      <Screen title="Transaction" showBack>
        <Txt variant="body" color={colors.textSecondary}>
          Transaction not found.
        </Txt>
      </Screen>
    );
  }

  const account = accounts.find((a) => a.id === txn.accountId);
  const inbound = txn.direction === 'in';
  const canPayAgain = txn.kind === 'payment';

  async function share() {
    setSharing(true);
    try {
      await sharePaymentAdvice({
        beneficiary: txn!.counterparty,
        amountCents: txn!.amountCents,
        fromAccount: account?.nickname ?? 'Everyday',
        theirRef: txn!.theirRef ?? '',
        myRef: txn!.myRef ?? '',
        date: new Date(txn!.date),
      });
    } finally {
      setSharing(false);
    }
  }

  function payAgain() {
    // Pay-again deep-links straight to P2 (Amount) with prefills → Success in 3 screens.
    const ben = beneficiaries.find((b) => b.id === txn!.beneficiaryId || b.name === txn!.counterparty);
    router.push({
      pathname: '/pay/amount',
      params: {
        benId: ben?.id,
        name: txn!.counterparty,
        bank: ben?.bank ?? 'Bank',
        acct: ben?.accountNumber ?? '',
        theirRef: txn!.theirRef ?? '',
      },
    });
  }

  return (
    <Screen
      title="Transaction"
      showBack
      footer={
        canPayAgain ? (
          <>
            <PrimaryButton label="Pay again" icon="repeat" onPress={payAgain} />
            <View style={{ height: spacing.sm }} />
            <PrimaryButton label="Share Payment Advice" icon="file-pdf-box" variant="ghost" loading={sharing} onPress={share} />
          </>
        ) : undefined
      }
    >
      <View style={styles.hero}>
        <View style={[styles.heroIcon, { backgroundColor: (inbound ? colors.success : colors.brandBright) + '22' }]}>
          <Icon name={inbound ? 'bank-transfer-in' : 'bank-transfer-out'} size={30} color={inbound ? colors.success : colors.brandBright} />
        </View>
        <Txt variant="amount" color={inbound ? colors.success : colors.textPrimary} style={{ marginTop: spacing.md }}>
          {inbound ? '+' : '-'}
          {formatRand(txn.amountCents, false)}
        </Txt>
        <Txt variant="bodyStrong" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>
          {txn.counterparty}
        </Txt>
      </View>

      <Card>
        <Row label="Date" value={new Date(txn.date).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })} />
        <Divider />
        <Row label="Account" value={account?.nickname ?? '—'} />
        {txn.theirRef ? (
          <>
            <Divider />
            <Row label="Their reference" value={txn.theirRef} />
          </>
        ) : null}
        {txn.myRef ? (
          <>
            <Divider />
            <Row label="My reference" value={txn.myRef} />
          </>
        ) : null}
        {txn.category ? (
          <>
            <Divider />
            <Row label="Category" value={txn.category} />
          </>
        ) : null}
        <Divider />
        <Row label="Fees" value="R0.00" />
      </Card>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Txt variant="label" color={colors.textSecondary}>
        {label}
      </Txt>
      <Txt variant="label" style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: spacing.lg },
  heroIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, gap: spacing.lg },
});
