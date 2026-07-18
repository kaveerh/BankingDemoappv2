import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AmountKeypad } from '../../src/components/AmountKeypad';
import { BiometricSheet } from '../../src/components/BiometricSheet';
import { Screen } from '../../src/components/Screen';
import { SuccessCheck } from '../../src/components/SuccessCheck';
import { Card, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, maskAccount, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

/** FR-05 Transfer between own accounts — 3 states: pick+amount → biometric → success. */
export default function TransferScreen() {
  const { accounts, transfer } = useStore();
  const [fromId, setFromId] = useState(accounts.find((a) => a.primary)?.id ?? accounts[0].id);
  const [toId, setToId] = useState(accounts.find((a) => !a.primary)?.id ?? accounts[1].id);
  const [amount, setAmount] = useState('');
  const [bioOpen, setBioOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = accounts.find((a) => a.id === fromId)!;
  const to = accounts.find((a) => a.id === toId)!;
  const amountCents = Math.round(parseFloat(amount || '0') * 100);
  const insufficient = amountCents > from.availableCents;
  const valid = amountCents > 0 && fromId !== toId && !insufficient;

  function swap() {
    setFromId(toId);
    setToId(fromId);
  }

  async function run() {
    setBioOpen(false);
    setError(null);
    const res = await transfer({ fromAccountId: fromId, toAccountId: toId, amountCents });
    if (res.ok) setDone(true);
    else setError('Transfer failed. Please try again.');
  }

  if (done) {
    return (
      <Screen title="Transfer complete" footer={<PrimaryButton label="Done" onPress={() => router.replace('/(tabs)')} />}>
        <View style={styles.successWrap}>
          <SuccessCheck />
          <Txt variant="amount" style={{ marginTop: spacing.xl }}>
            {formatRand(amountCents)}
          </Txt>
          <Txt variant="bodyStrong" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>
            {from.nickname} → {to.nickname}
          </Txt>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      title="Transfer"
      showBack
      footer={
        <>
          {insufficient && (
            <Txt variant="caption" color={colors.danger} style={{ textAlign: 'center', marginBottom: spacing.sm }}>
              Insufficient funds in {from.nickname}
            </Txt>
          )}
          <PrimaryButton label="Confirm transfer" icon="fingerprint" onPress={() => setBioOpen(true)} disabled={!valid} />
        </>
      }
    >
      <Card>
        <AccountPicker label="From" account={from} onCycle={() => setFromId(nextId(accounts.map((a) => a.id), fromId, toId))} />
        <Pressable onPress={swap} style={styles.swapBtn}>
          <Icon name="swap-vertical" size={22} color={colors.brandBright} />
        </Pressable>
        <AccountPicker label="To" account={to} onCycle={() => setToId(nextId(accounts.map((a) => a.id), toId, fromId))} />
      </Card>

      <View style={{ alignItems: 'center', paddingVertical: spacing.sm }}>
        <Txt variant="amount" color={amountCents > 0 ? colors.textPrimary : colors.textMuted}>
          {amount === '' ? 'R0.00' : formatRand(amountCents)}
        </Txt>
      </View>

      {error && (
        <Txt variant="caption" color={colors.danger} style={{ textAlign: 'center' }}>
          {error}
        </Txt>
      )}

      <AmountKeypad value={amount} onChange={setAmount} />

      <BiometricSheet visible={bioOpen} title="Confirm transfer" onSuccess={run} onCancel={() => setBioOpen(false)} />
    </Screen>
  );
}

function nextId(ids: string[], current: string, exclude: string): string {
  const candidates = ids.filter((id) => id !== exclude);
  const idx = candidates.indexOf(current);
  return candidates[(idx + 1) % candidates.length];
}

function AccountPicker({ label, account, onCycle }: { label: string; account: { nickname: string; number: string; availableCents: number }; onCycle: () => void }) {
  return (
    <Pressable onPress={onCycle} style={styles.picker}>
      <View>
        <Txt variant="caption" color={colors.textSecondary}>
          {label}
        </Txt>
        <Txt variant="bodyStrong">
          {account.nickname} · {maskAccount(account.number)}
        </Txt>
        <Txt variant="caption" color={colors.textSecondary}>
          {formatRand(account.availableCents)} available
        </Txt>
      </View>
      <Icon name="chevron-down" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  picker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm },
  swapBtn: { alignSelf: 'center', width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceHigh, alignItems: 'center', justifyContent: 'center', marginVertical: spacing.xs },
  successWrap: { alignItems: 'center', paddingVertical: spacing.xxl, marginTop: spacing.xl },
});
