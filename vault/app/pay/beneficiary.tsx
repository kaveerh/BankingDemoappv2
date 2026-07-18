import { router } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { Card, Divider, Icon, ListRow, Txt } from '../../src/components/ui';
import { colors, maskAccount, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';
import { Beneficiary } from '../../src/data/types';

/** P1 — Select beneficiary. Search auto-focuses; recents (top 3) then A–Z list. */
export default function SelectBeneficiary() {
  const { beneficiaries } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<TextInput>(null);

  const recents = useMemo(
    () => [...beneficiaries].filter((b) => b.lastPaidAt).sort((a, b) => (b.lastPaidAt ?? 0) - (a.lastPaidAt ?? 0)).slice(0, 3),
    [beneficiaries],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? beneficiaries.filter((b) => b.name.toLowerCase().includes(q) || b.bank.toLowerCase().includes(q)) : beneficiaries;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [beneficiaries, query]);

  function select(b: Beneficiary) {
    router.push({
      pathname: '/pay/amount',
      params: { benId: b.id, name: b.name, bank: b.bank, acct: b.accountNumber, theirRef: b.lastTheirRef ?? '' },
    });
  }

  return (
    <Screen title="Pay beneficiary" showBack scroll={false}>
      <View style={styles.searchBox}>
        <Icon name="magnify" size={22} color={colors.textMuted} />
        <TextInput
          ref={inputRef}
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder="Search beneficiaries"
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
      </View>

      <View style={{ flex: 1, marginTop: spacing.md }}>
        {query.trim() === '' && recents.length > 0 && (
          <>
            <Txt variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
              RECENTS
            </Txt>
            <Card style={{ padding: 0, overflow: 'hidden', marginBottom: spacing.lg }}>
              {recents.map((b, i) => (
                <View key={b.id}>
                  {i > 0 && <Divider />}
                  <ListRow icon="account" title={b.name} subtitle={`${b.bank} · ${maskAccount(b.accountNumber)}`} onPress={() => select(b)} />
                </View>
              ))}
            </Card>
          </>
        )}

        <Txt variant="caption" color={colors.textMuted} style={styles.sectionLabel}>
          ALL BENEFICIARIES
        </Txt>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {filtered.map((b, i) => (
            <View key={b.id}>
              {i > 0 && <Divider />}
              <ListRow icon="account-outline" title={b.name} subtitle={`${b.bank} · ${maskAccount(b.accountNumber)}`} onPress={() => select(b)} />
            </View>
          ))}
          {filtered.length === 0 && (
            <View style={{ padding: spacing.xl, alignItems: 'center' }}>
              <Txt variant="label" color={colors.textMuted}>
                No matches
              </Txt>
            </View>
          )}
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, color: colors.textPrimary, fontSize: 16 },
  sectionLabel: { marginLeft: spacing.xs, marginBottom: spacing.sm },
});
