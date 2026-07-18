import { router } from 'expo-router';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSnackbar } from '../../src/components/Snackbar';
import { CardVisual } from '../../src/components/CardVisual';
import { Card, Icon, PrimaryButton, Txt } from '../../src/components/ui';
import { Screen } from '../../src/components/Screen';
import { colors, formatRand, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

/** S-04 Cards — list of cards + one-tap virtual card creation (R5). */
export default function CardsScreen() {
  const { cards, createVirtualCard } = useStore();
  const snackbar = useSnackbar();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('1000');

  function create() {
    const c = createVirtualCard(name.trim() || 'Virtual card', Math.round(parseFloat(limit || '0') * 100));
    setCreating(false);
    setName('');
    setLimit('1000');
    snackbar.show(`${c.label} ready · limit ${formatRand(c.limitCents)}`);
  }

  return (
    <Screen title="Cards" action="plus" onAction={() => setCreating(true)}>
      {cards.map((c) => (
        <Pressable key={c.id} onPress={() => router.push(`/cards/${c.id}`)} style={{ marginBottom: spacing.xs }}>
          <CardVisual card={c} />
          <View style={styles.metaRow}>
            <Txt variant="caption" color={colors.textSecondary}>
              {c.virtual ? 'Virtual' : 'Physical'} · Limit {formatRand(c.limitCents)}
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Txt variant="caption" color={c.frozen ? colors.warning : colors.success}>
                {c.frozen ? 'Frozen' : 'Active'}
              </Txt>
              <Icon name="chevron-right" size={18} color={colors.textMuted} />
            </View>
          </View>
        </Pressable>
      ))}

      <Pressable onPress={() => setCreating(true)}>
        <Card style={styles.addCard}>
          <Icon name="plus-circle-outline" size={28} color={colors.brandBright} />
          <Txt variant="bodyStrong" color={colors.brandBright}>
            Create virtual card
          </Txt>
          <Txt variant="caption" color={colors.textSecondary}>
            One tap · set a limit · ready in seconds
          </Txt>
        </Card>
      </Pressable>

      <Modal visible={creating} transparent animationType="slide" onRequestClose={() => setCreating(false)}>
        <Pressable style={styles.backdrop} onPress={() => setCreating(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handle} />
            <Txt variant="titleMedium">New virtual card</Txt>
            <Txt variant="caption" color={colors.textSecondary} style={{ marginTop: 4, marginBottom: spacing.lg }}>
              Great for online subscriptions you can kill anytime.
            </Txt>
            <Txt variant="label" color={colors.textSecondary}>
              Card name
            </Txt>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Streaming"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <Txt variant="label" color={colors.textSecondary} style={{ marginTop: spacing.md }}>
              Monthly limit (R)
            </Txt>
            <TextInput
              value={limit}
              onChangeText={setLimit}
              keyboardType="number-pad"
              placeholder="1000"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <View style={{ height: spacing.lg }} />
            <PrimaryButton label="Create card" icon="credit-card-plus-outline" onPress={create} />
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm, paddingHorizontal: spacing.xs },
  addCard: { alignItems: 'center', gap: spacing.xs, borderStyle: 'dashed' },
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.lg },
  input: {
    marginTop: spacing.xs,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    height: 52,
    color: colors.textPrimary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
