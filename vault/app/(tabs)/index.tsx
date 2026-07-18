import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountCard } from '../../src/components/AccountCard';
import { useSnackbar } from '../../src/components/Snackbar';
import { Card, Icon, IconName, PrimaryTile, Txt } from '../../src/components/ui';
import { VaultTopAppBar } from '../../src/components/VaultTopAppBar';
import { colors, formatRand, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

const TILES: { icon: IconName; label: string; go: () => void }[] = [
  { icon: 'bank-transfer-out', label: 'Pay', go: () => router.push('/pay/beneficiary') },
  { icon: 'swap-horizontal', label: 'Transfer', go: () => router.push('/pay/transfer') },
  { icon: 'cellphone', label: 'Buy Airtime', go: () => router.push('/pay/airtime') },
  { icon: 'qrcode-scan', label: 'QR Pay', go: () => router.push('/edge/qr') },
  { icon: 'credit-card-outline', label: 'Cards', go: () => router.push('/(tabs)/cards') },
  { icon: 'file-document-outline', label: 'Statements', go: () => router.push('/(tabs)/inbox') },
  { icon: 'cash-fast', label: 'Cardless Cash', go: () => router.push('/edge/cash') },
  { icon: 'lifebuoy', label: 'Help', go: () => router.push('/(tabs)/profile') },
];

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = SCREEN_W - spacing.lg * 2;

export default function HomeScreen() {
  const { accounts, transactions, balanceHidden, toggleBalanceHidden } = useStore();
  const snackbar = useSnackbar();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(0);
  const [insightsOpen, setInsightsOpen] = useState(false);

  const insights = useMemo(() => computeInsights(transactions), [transactions]);

  return (
    <View style={styles.root}>
      <VaultTopAppBar title="Hi, Thandi" subtitle="Good to see you" action="bell-outline" onAction={() => router.push('/(tabs)/inbox')} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]} showsVerticalScrollIndicator={false}>
        {/* Account card stack — the ONLY permitted horizontal scroller (page-snapped pager) */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={CARD_W + spacing.md}
          onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (CARD_W + spacing.md)))}
          contentContainerStyle={{ gap: spacing.md }}
        >
          {accounts.map((a) => (
            <AccountCard
              key={a.id}
              account={a}
              width={CARD_W}
              hidden={balanceHidden}
              onToggleHide={toggleBalanceHidden}
              onCopied={() => snackbar.show('Account number copied — ready to paste.')}
              onPress={() => router.push(`/account/${a.id}`)}
            />
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {accounts.map((a, i) => (
            <View key={a.id} style={[styles.dot, i === page && styles.dotActive]} />
          ))}
        </View>

        {/* 8 quick-action tiles — 4×2 grid, no wrap/truncation */}
        <View style={styles.grid}>
          {TILES.map((t) => (
            <View key={t.label} style={styles.gridCell}>
              <PrimaryTile icon={t.icon} label={t.label} onPress={t.go} />
            </View>
          ))}
        </View>

        {/* Insights strip — collapsed by default, expands inline (no horizontal scroll) */}
        <Card style={{ padding: spacing.md }}>
          <Pressable onPress={() => setInsightsOpen((v) => !v)} style={styles.insightsHead}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Icon name="chart-bar" size={20} color={colors.brandBright} />
              <Txt variant="bodyStrong">Spent this month</Txt>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Txt variant="bodyStrong" color={colors.textSecondary}>
                {formatRand(insights.total)}
              </Txt>
              <Icon name={insightsOpen ? 'chevron-up' : 'chevron-down'} size={22} color={colors.textMuted} />
            </View>
          </Pressable>
          {insightsOpen && (
            <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
              {insights.categories.map((c) => (
                <View key={c.name}>
                  <View style={styles.insightRow}>
                    <Txt variant="caption" color={colors.textSecondary}>
                      {c.name}
                    </Txt>
                    <Txt variant="caption" color={colors.textSecondary}>
                      {formatRand(c.amount)}
                    </Txt>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${(c.amount / insights.max) * 100}%` }]} />
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

function computeInsights(transactions: { direction: string; amountCents: number; category?: string; date: number }[]) {
  const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const spend = transactions.filter((t) => t.direction === 'out' && t.date >= monthAgo);
  const byCat = new Map<string, number>();
  for (const t of spend) {
    const c = t.category ?? 'Other';
    byCat.set(c, (byCat.get(c) ?? 0) + t.amountCents);
  }
  const categories = Array.from(byCat.entries())
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const total = spend.reduce((s, t) => s + t.amountCents, 0);
  const max = categories[0]?.amount ?? 1;
  return { categories, total, max };
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.md },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: -spacing.xs },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.brandBright, width: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm },
  gridCell: { width: '25%', paddingVertical: spacing.md, alignItems: 'center' },
  insightsHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  insightRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceHigh, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4, backgroundColor: colors.brandBright },
});
