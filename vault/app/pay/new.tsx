import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Switch, TextInput, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { Card, Chip, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

/** B0 — Capture a new beneficiary (bank auto-detected), then join P2→P3→P4. */
export default function PayNew() {
  const { detectBank } = useStore();
  const [name, setName] = useState('');
  const [acct, setAcct] = useState('');
  const [save, setSave] = useState(true);

  const bank = detectBank(acct);
  const valid = name.trim().length > 1 && acct.replace(/\D/g, '').length >= 6;

  function cont() {
    router.push({
      pathname: '/pay/amount',
      params: { name: name.trim(), bank: bank ?? 'Unknown bank', acct, isNew: '1', save: save ? '1' : '0', theirRef: name.trim() },
    });
  }

  return (
    <Screen
      title="Pay someone new"
      showBack
      footer={<PrimaryButton label="Continue" icon="arrow-right" onPress={cont} disabled={!valid} />}
    >
      <Card>
        <Txt variant="caption" color={colors.textSecondary}>
          Their name
        </Txt>
        <TextInput value={name} onChangeText={setName} placeholder="e.g. John Dlamini" placeholderTextColor={colors.textMuted} style={styles.input} />

        <View style={{ height: spacing.lg }} />
        <Txt variant="caption" color={colors.textSecondary}>
          Account number
        </Txt>
        <TextInput
          value={acct}
          onChangeText={setAcct}
          keyboardType="number-pad"
          placeholder="Digits only"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <View style={styles.bankRow}>
          {acct.replace(/\D/g, '').length >= 2 ? (
            bank ? (
              <>
                <Icon name="bank-check" size={16} color={colors.success} />
                <Txt variant="caption" color={colors.success}>
                  Bank detected: {bank}
                </Txt>
              </>
            ) : (
              <>
                <Icon name="bank-outline" size={16} color={colors.textMuted} />
                <Txt variant="caption" color={colors.textMuted}>
                  Bank not recognised — you can still pay
                </Txt>
              </>
            )
          ) : (
            <Txt variant="caption" color={colors.textMuted}>
              We'll auto-detect the bank from the number
            </Txt>
          )}
        </View>
      </Card>

      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Txt variant="bodyStrong">Save as beneficiary</Txt>
          <Txt variant="caption" color={colors.textSecondary}>
            Pay them again in fewer taps
          </Txt>
        </View>
        <Switch value={save} onValueChange={setSave} trackColor={{ true: colors.brand }} thumbColor="#fff" />
      </Card>

      <View style={{ alignSelf: 'flex-start' }}>
        <Chip label="5-screen flow · on benchmark" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { marginTop: 4, borderBottomWidth: 1, borderBottomColor: colors.border, color: colors.textPrimary, fontSize: 16, paddingVertical: 8 },
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.md },
});
