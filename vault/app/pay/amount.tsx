import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AmountKeypad } from '../../src/components/AmountKeypad';
import { Screen } from '../../src/components/Screen';
import { Card, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, maskAccount, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

/** P2 — Amount & reference. From-account defaults to primary; refs prefilled; inline balance check. */
export default function AmountScreen() {
  const params = useLocalSearchParams<{
    benId?: string;
    name?: string;
    bank?: string;
    acct?: string;
    theirRef?: string;
    isNew?: string;
    kind?: string;
  }>();
  const { accounts } = useStore();

  const [fromId, setFromId] = useState(accounts.find((a) => a.primary)?.id ?? accounts[0].id);
  const [amount, setAmount] = useState('');
  const [theirRef, setTheirRef] = useState(params.theirRef || (params.name ?? ''));
  const [myRef, setMyRef] = useState(params.name ?? '');
  const [pickerOpen, setPickerOpen] = useState(false);

  const from = accounts.find((a) => a.id === fromId)!;
  const amountCents = Math.round(parseFloat(amount || '0') * 100);
  const insufficient = amountCents > from.availableCents;
  const canContinue = amountCents > 0 && !insufficient;

  const title = params.kind === 'airtime' ? 'Airtime amount' : 'Amount & reference';

  function cont() {
    router.push({
      pathname: '/pay/confirm',
      params: {
        ...params,
        fromId,
        amount: String(amountCents),
        theirRef,
        myRef,
      },
    });
  }

  return (
    <Screen
      title={title}
      subtitle={params.name ? `To ${params.name}` : undefined}
      showBack
      scroll
      footer={
        <>
          {insufficient && (
            <View style={styles.warnRow}>
              <Icon name="alert-circle-outline" size={18} color={colors.danger} />
              <Txt variant="caption" color={colors.danger}>
                Insufficient funds in {from.nickname}
              </Txt>
            </View>
          )}
          <PrimaryButton label="Continue" icon="arrow-right" onPress={cont} disabled={!canContinue} />
        </>
      }
    >
      {/* From account */}
      <Pressable onPress={() => setPickerOpen((v) => !v)}>
        <Card style={styles.fromCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={styles.accIcon}>
              <Icon name="wallet-outline" size={20} color={colors.brandBright} />
            </View>
            <View>
              <Txt variant="caption" color={colors.textSecondary}>
                From
              </Txt>
              <Txt variant="bodyStrong">
                {from.nickname} · {maskAccount(from.number)}
              </Txt>
              <Txt variant="caption" color={colors.textSecondary}>
                {formatRand(from.availableCents)} available
              </Txt>
            </View>
          </View>
          <Icon name={pickerOpen ? 'chevron-up' : 'chevron-down'} size={22} color={colors.textMuted} />
        </Card>
      </Pressable>
      {pickerOpen &&
        accounts
          .filter((a) => a.id !== fromId)
          .map((a) => (
            <Pressable
              key={a.id}
              onPress={() => {
                setFromId(a.id);
                setPickerOpen(false);
              }}
            >
              <Card style={styles.accOption}>
                <Txt variant="bodyStrong">
                  {a.nickname} · {maskAccount(a.number)}
                </Txt>
                <Txt variant="caption" color={colors.textSecondary}>
                  {formatRand(a.availableCents)}
                </Txt>
              </Card>
            </Pressable>
          ))}

      {/* Amount display */}
      <View style={styles.amountBox}>
        <Txt variant="amount" color={amountCents > 0 ? colors.textPrimary : colors.textMuted}>
          {amount === '' ? 'R0.00' : formatRand(amountCents)}
        </Txt>
      </View>

      {/* References */}
      <Card>
        <Txt variant="caption" color={colors.textSecondary}>
          Their reference (shows on their statement)
        </Txt>
        <TextInput value={theirRef} onChangeText={setTheirRef} style={styles.input} placeholderTextColor={colors.textMuted} />
        <View style={{ height: spacing.md }} />
        <Txt variant="caption" color={colors.textSecondary}>
          My reference (shows on mine)
        </Txt>
        <TextInput value={myRef} onChangeText={setMyRef} style={styles.input} placeholderTextColor={colors.textMuted} />
      </Card>

      <AmountKeypad value={amount} onChange={setAmount} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fromCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  accIcon: { width: 40, height: 40, borderRadius: radius.sm, backgroundColor: colors.surfaceHigh, alignItems: 'center', justifyContent: 'center' },
  accOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md },
  amountBox: { alignItems: 'center', paddingVertical: spacing.sm },
  input: {
    marginTop: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    color: colors.textPrimary,
    fontSize: 16,
    paddingVertical: 6,
  },
  warnRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm, justifyContent: 'center' },
});
