import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AmountKeypad } from '../../src/components/AmountKeypad';
import { BiometricSheet } from '../../src/components/BiometricSheet';
import { FauxQr } from '../../src/components/FauxQr';
import { Screen } from '../../src/components/Screen';
import { Card, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

const QUICK = [20000, 50000, 100000, 200000];
const EXPIRY_SECONDS = 300;

type Phase = 'amount' | 'code';

/** FR-16 Cardless cash — amount → confirm (inline biometric) → one-time code + QR with expiry. */
export default function CardlessCash() {
  const { accounts } = useStore();
  const [phase, setPhase] = useState<Phase>('amount');
  const [amount, setAmount] = useState('');
  const [bioOpen, setBioOpen] = useState(false);
  const [code, setCode] = useState('');
  const [remaining, setRemaining] = useState(EXPIRY_SECONDS);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const amountCents = Math.round(parseFloat(amount || '0') * 100);
  const primary = accounts.find((a) => a.primary)!;
  const valid = amountCents >= 10000 && amountCents <= primary.availableCents;

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  function issue() {
    setBioOpen(false);
    setCode(String(Math.floor(100000 + Math.random() * 900000)));
    setRemaining(EXPIRY_SECONDS);
    setPhase('code');
    timer.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          if (timer.current) clearInterval(timer.current);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  }

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const expired = remaining === 0;

  if (phase === 'code') {
    return (
      <Screen title="Cardless cash code" footer={<PrimaryButton label="Done" onPress={() => router.replace('/(tabs)')} />}>
        <Card style={{ alignItems: 'center', gap: spacing.md }}>
          <Txt variant="caption" color={colors.textSecondary}>
            Withdraw at any Vault ATM
          </Txt>
          <Txt variant="amount">{formatRand(amountCents)}</Txt>

          <View style={[styles.qrWrap, expired && { opacity: 0.25 }]}>
            <FauxQr value={code} size={168} />
          </View>

          <View style={styles.codeRow}>
            {code.split('').map((d, i) => (
              <View key={i} style={[styles.codeCell, expired && { borderColor: colors.danger }]}>
                <Txt variant="titleMedium" color={expired ? colors.danger : colors.textPrimary}>
                  {d}
                </Txt>
              </View>
            ))}
          </View>

          <View style={styles.timerRow}>
            <Icon name={expired ? 'timer-off-outline' : 'timer-outline'} size={18} color={expired ? colors.danger : colors.warning} />
            <Txt variant="label" color={expired ? colors.danger : colors.warning}>
              {expired ? 'Code expired — request a new one' : `Expires in ${mm}:${ss}`}
            </Txt>
          </View>
        </Card>

        {expired && <PrimaryButton label="Request new code" icon="refresh" onPress={issue} />}
      </Screen>
    );
  }

  return (
    <Screen
      title="Cardless cash"
      showBack
      footer={<PrimaryButton label="Confirm withdrawal" icon="fingerprint" onPress={() => setBioOpen(true)} disabled={!valid} />}
    >
      <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs }}>
        QUICK AMOUNTS
      </Txt>
      <View style={styles.quickWrap}>
        {QUICK.map((q) => (
          <View key={q} style={styles.quickCell}>
            <PrimaryButton label={formatRand(q, true)} variant={amountCents === q ? 'brand' : 'ghost'} onPress={() => setAmount(String(q / 100))} />
          </View>
        ))}
      </View>

      <View style={{ alignItems: 'center', paddingVertical: spacing.sm }}>
        <Txt variant="amount" color={amountCents > 0 ? colors.textPrimary : colors.textMuted}>
          {amount === '' ? 'R0.00' : formatRand(amountCents)}
        </Txt>
        {amountCents > 0 && amountCents < 10000 && (
          <Txt variant="caption" color={colors.danger}>
            Minimum withdrawal is R100.00
          </Txt>
        )}
      </View>

      <AmountKeypad value={amount} onChange={setAmount} />

      <BiometricSheet visible={bioOpen} title="Confirm withdrawal" onSuccess={issue} onCancel={() => setBioOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  quickWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quickCell: { width: '47.5%' },
  qrWrap: { padding: spacing.md, backgroundColor: '#fff', borderRadius: radius.md },
  codeRow: { flexDirection: 'row', gap: spacing.sm },
  codeCell: {
    width: 40,
    height: 52,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
