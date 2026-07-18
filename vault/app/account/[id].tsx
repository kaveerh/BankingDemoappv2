import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { Card, Divider, Icon, IconName, Txt } from '../../src/components/ui';
import { colors, formatRand, maskAccount, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';
import { Transaction } from '../../src/data/types';

const FILTERS = ['All', 'In', 'Out', 'Payments', 'Card'] as const;
type Filter = (typeof FILTERS)[number];

const KIND_ICON: Record<Transaction['kind'], IconName> = {
  payment: 'bank-transfer-out',
  transfer: 'swap-horizontal',
  card: 'credit-card-outline',
  'debit-order': 'repeat',
  airtime: 'cellphone',
  deposit: 'bank-transfer-in',
};

export default function AccountDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { accounts, transactions } = useStore();
  const account = accounts.find((a) => a.id === id) ?? accounts[0];
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');

  const txns = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions
      .filter((t) => t.accountId === account.id)
      .filter((t) => {
        if (filter === 'In') return t.direction === 'in';
        if (filter === 'Out') return t.direction === 'out';
        if (filter === 'Payments') return t.kind === 'payment';
        if (filter === 'Card') return t.kind === 'card';
        return true;
      })
      .filter((t) => (q ? t.counterparty.toLowerCase().includes(q) || (t.theirRef ?? '').toLowerCase().includes(q) : true));
  }, [transactions, account.id, filter, query]);

  return (
    <Screen title={account.nickname} subtitle={maskAccount(account.number)} showBack>
      {/* Detailed balance breakdown */}
      <Card>
        <Txt variant="caption" color={colors.textSecondary}>
          Available balance
        </Txt>
        <Txt variant="amount" style={{ marginVertical: spacing.xs }}>
          {formatRand(account.availableCents)}
        </Txt>
        <Divider />
        <View style={{ height: spacing.sm }} />
        <BreakRow label="Current balance" value={account.availableCents + account.pendingCents} />
        <BreakRow label="Pending" value={account.pendingCents} muted />
        <BreakRow label="Holds" value={account.holdsCents} muted />
      </Card>

      {/* Search */}
      <View style={styles.searchBox}>
        <Icon name="magnify" size={20} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search transactions"
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
      </View>

      {/* Filters (vertical page — chips wrap, no horizontal scroller) */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterChip, filter === f && styles.filterActive]}>
            <Txt variant="caption" color={filter === f ? colors.onBrand : colors.textSecondary}>
              {f}
            </Txt>
          </Pressable>
        ))}
      </View>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {txns.map((t, i) => (
          <View key={t.id}>
            {i > 0 && <Divider />}
            <Pressable onPress={() => router.push(`/txn/${t.id}`)} style={styles.txnRow}>
              <View style={[styles.txnIcon, { backgroundColor: (t.direction === 'in' ? colors.success : colors.brandBright) + '22' }]}>
                <Icon name={KIND_ICON[t.kind]} size={20} color={t.direction === 'in' ? colors.success : colors.brandBright} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="bodyStrong" numberOfLines={1}>
                  {t.counterparty}
                </Txt>
                <Txt variant="caption" color={colors.textSecondary}>
                  {new Date(t.date).toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' })}
                  {t.theirRef ? ` · ${t.theirRef}` : ''}
                </Txt>
              </View>
              <Txt variant="bodyStrong" color={t.direction === 'in' ? colors.success : colors.textPrimary}>
                {t.direction === 'in' ? '+' : '-'}
                {formatRand(t.amountCents, false)}
              </Txt>
            </Pressable>
          </View>
        ))}
        {txns.length === 0 && (
          <View style={{ padding: spacing.xl, alignItems: 'center' }}>
            <Txt variant="label" color={colors.textMuted}>
              No transactions
            </Txt>
          </View>
        )}
      </Card>
    </Screen>
  );
}

function BreakRow({ label, value, muted }: { label: string; value: number; muted?: boolean }) {
  return (
    <View style={styles.breakRow}>
      <Txt variant="label" color={colors.textSecondary}>
        {label}
      </Txt>
      <Txt variant="label" color={muted ? colors.textMuted : colors.textPrimary}>
        {formatRand(value)}
      </Txt>
    </View>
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
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, color: colors.textPrimary, fontSize: 16 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterChip: { paddingHorizontal: spacing.lg, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  filterActive: { backgroundColor: colors.brand, borderColor: colors.brand },
  breakRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  txnRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  txnIcon: { width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
});
