import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { useSnackbar } from '../../src/components/Snackbar';
import { Card, Chip, Divider, Icon, IconName, ListRow, Txt } from '../../src/components/ui';
import { colors, formatRand, spacing } from '../../src/design/theme';
import { openStatement } from '../../src/data/documents';
import { useStore } from '../../src/data/store';

const KIND_ICON: Record<string, IconName> = {
  txn: 'bank-transfer',
  security: 'shield-check',
  statement: 'file-document-outline',
  link: 'link-variant',
};

const MONTHS = ['June 2026', 'May 2026', 'April 2026'];

export default function InboxScreen() {
  const { notifications, markAllRead, paymentLinks } = useStore();
  const snackbar = useSnackbar();
  const [tab, setTab] = useState<'activity' | 'statements'>('activity');

  return (
    <Screen title="Inbox" action="check-all" onAction={markAllRead}>
      <View style={styles.segment}>
        {(['activity', 'statements'] as const).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.segBtn, tab === t && styles.segActive]}>
            <Txt variant="label" color={tab === t ? colors.onBrand : colors.textSecondary}>
              {t === 'activity' ? 'Activity' : 'Statements'}
            </Txt>
          </Pressable>
        ))}
      </View>

      {tab === 'activity' ? (
        <>
          {paymentLinks.length > 0 && (
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              {paymentLinks.map((l, i) => (
                <View key={l.id}>
                  {i > 0 && <Divider />}
                  <ListRow
                    icon="link-variant"
                    title={`Payment link · ${l.reference}`}
                    subtitle={l.url}
                    tint={colors.accent}
                    right={<Chip label={l.status === 'paid' ? 'Paid' : 'Pending'} tint={l.status === 'paid' ? colors.success : colors.warning} />}
                  />
                </View>
              ))}
            </Card>
          )}
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            {notifications.map((n, i) => (
              <View key={n.id}>
                {i > 0 && <Divider />}
                <ListRow
                  icon={KIND_ICON[n.kind] ?? 'bell-outline'}
                  title={n.title}
                  subtitle={n.body}
                  tint={n.read ? colors.textMuted : colors.brandBright}
                  right={n.read ? undefined : <View style={styles.unreadDot} />}
                  onPress={n.txnId ? () => router.push(`/txn/${n.txnId}`) : undefined}
                />
              </View>
            ))}
          </Card>
        </>
      ) : (
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {MONTHS.map((m, i) => (
            <View key={m}>
              {i > 0 && <Divider />}
              <ListRow
                icon="file-document-outline"
                title={`Statement · ${m}`}
                subtitle="Everyday · opens directly, no password"
                onPress={async () => {
                  snackbar.show('Opening statement…');
                  await openStatement('Everyday', m);
                }}
                right={<Icon name="tray-arrow-down" size={20} color={colors.textMuted} />}
              />
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 999, padding: 4, borderWidth: 1, borderColor: colors.border },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 999 },
  segActive: { backgroundColor: colors.brand },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
});
