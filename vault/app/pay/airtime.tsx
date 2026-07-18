import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { Card, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

const RECENTS = ['082 123 4567', '083 555 0142'];
const QUICK = [500, 1000, 2900, 5000];

/** FR-06 Buy airtime — network auto-detected, then joins the amount/confirm/success flow. */
export default function AirtimeScreen() {
  const { detectNetwork } = useStore();
  const [number, setNumber] = useState('');
  const network = detectNetwork(number);
  const valid = number.replace(/\D/g, '').length >= 9;

  function go(amountRands?: number) {
    router.push({
      pathname: '/pay/amount',
      params: {
        name: number,
        bank: network ?? 'Mobile',
        kind: 'airtime',
        theirRef: 'Airtime',
        ...(amountRands ? { theirRef: `Airtime ${network ?? ''}`.trim() } : {}),
      },
    });
  }

  return (
    <Screen title="Buy airtime & data" showBack footer={<PrimaryButton label="Continue" icon="arrow-right" onPress={() => go()} disabled={!valid} />}>
      <Card>
        <Txt variant="caption" color={colors.textSecondary}>
          Mobile number
        </Txt>
        <TextInput
          value={number}
          onChangeText={setNumber}
          keyboardType="phone-pad"
          placeholder="082 123 4567"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <View style={styles.netRow}>
          {network ? (
            <>
              <Icon name="cellphone-check" size={16} color={colors.success} />
              <Txt variant="caption" color={colors.success}>
                Network: {network}
              </Txt>
            </>
          ) : (
            <Txt variant="caption" color={colors.textMuted}>
              Network auto-detected from the number
            </Txt>
          )}
        </View>
      </Card>

      <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs }}>
        RECENT NUMBERS
      </Txt>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {RECENTS.map((r, i) => (
          <Pressable key={r} onPress={() => setNumber(r)} style={[styles.recent, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Icon name="history" size={20} color={colors.textMuted} />
            <Txt variant="bodyStrong">{r}</Txt>
          </Pressable>
        ))}
      </Card>

      <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs }}>
        QUICK AMOUNTS
      </Txt>
      <View style={styles.quickWrap}>
        {QUICK.map((q) => (
          <Pressable key={q} onPress={() => valid && go(q)} disabled={!valid} style={[styles.quick, !valid && { opacity: 0.4 }]}>
            <Txt variant="bodyStrong" color={colors.brandBright}>
              R{q / 100}
            </Txt>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { marginTop: 4, borderBottomWidth: 1, borderBottomColor: colors.border, color: colors.textPrimary, fontSize: 16, paddingVertical: 8 },
  netRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.md },
  recent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  quickWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  quick: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
