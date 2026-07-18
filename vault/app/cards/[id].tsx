import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import { CardVisual } from '../../src/components/CardVisual';
import { Screen } from '../../src/components/Screen';
import { useSnackbar } from '../../src/components/Snackbar';
import { Card, Divider, Icon, IconName, PrimaryButton, Txt } from '../../src/components/ui';
import { colors, formatRand, radius, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';
import { Card as CardModel } from '../../src/data/types';

const CVV_PERIOD = 300; // seconds — CVV cycles every 5 minutes (FR-12)

/** Deterministic CVV from card id + time window so it "rotates" every 5 min. */
function cvvFor(cardId: string, windowIndex: number): string {
  let h = 7;
  const s = cardId + ':' + windowIndex;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return String(h % 1000).padStart(3, '0');
}

export default function CardDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cards, toggleFreeze, toggleChannel, setCardLimit, killCard } = useStore();
  const snackbar = useSnackbar();
  const card = cards.find((c) => c.id === id);

  const [flipped, setFlipped] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [limitText, setLimitText] = useState(card ? String(Math.round(card.limitCents / 100)) : '');
  const flip = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    Animated.spring(flip, { toValue: flipped ? 1 : 0, useNativeDriver: true, friction: 8, tension: 10 }).start();
  }, [flipped, flip]);

  if (!card) {
    return (
      <Screen title="Card" showBack>
        <Txt variant="body" color={colors.textSecondary}>
          This card is no longer available.
        </Txt>
      </Screen>
    );
  }

  const windowIndex = Math.floor(now / 1000 / CVV_PERIOD);
  const cvv = cvvFor(card.id, windowIndex);
  const secsLeft = CVV_PERIOD - Math.floor((now / 1000) % CVV_PERIOD);
  const mm = String(Math.floor(secsLeft / 60)).padStart(2, '0');
  const ss = String(secsLeft % 60).padStart(2, '0');
  const progress = secsLeft / CVV_PERIOD;

  const frontRotate = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  function applyLimit() {
    const cents = Math.round(parseFloat(limitText || '0') * 100);
    setCardLimit(card!.id, cents);
    snackbar.show(`Limit set to ${formatRand(cents)}`);
  }

  return (
    <Screen title={card.label} showBack>
      {/* Flip card */}
      <Pressable onPress={() => setFlipped((v) => !v)} style={{ height: 200 }}>
        <Animated.View style={[styles.face, { transform: [{ perspective: 1000 }, { rotateY: frontRotate }] }]}>
          <CardVisual card={card} />
        </Animated.View>
        <Animated.View style={[styles.face, styles.back, { transform: [{ perspective: 1000 }, { rotateY: backRotate }] }]}>
          <LinearGradient colors={[card.colorTo, card.colorFrom]} style={styles.backInner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <View style={styles.magstripe} />
            <View style={styles.cvvBlock}>
              <Txt variant="caption" color="rgba(255,255,255,0.7)">
                Dynamic CVV
              </Txt>
              <Txt variant="titleLarge" color="#fff" style={{ letterSpacing: 6 }}>
                {cvv}
              </Txt>
            </View>
            <Txt variant="caption" color="rgba(255,255,255,0.85)">
              CVV rotates in {mm}:{ss}
            </Txt>
            <View style={styles.ringTrack}>
              <View style={[styles.ringFill, { width: `${progress * 100}%` }]} />
            </View>
          </LinearGradient>
        </Animated.View>
      </Pressable>
      <Txt variant="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
        Tap the card to flip · CVV cycling every 5 min
      </Txt>

      {/* Freeze */}
      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 }}>
          <View style={[styles.iconChip, { backgroundColor: (card.frozen ? colors.warning : colors.brandBright) + '22' }]}>
            <Icon name="snowflake" size={22} color={card.frozen ? colors.warning : colors.brandBright} />
          </View>
          <View>
            <Txt variant="bodyStrong">Freeze card</Txt>
            <Txt variant="caption" color={colors.textSecondary}>
              {card.frozen ? 'Card is frozen — spending blocked' : 'Instantly block all spending'}
            </Txt>
          </View>
        </View>
        <Switch
          value={card.frozen}
          onValueChange={() => {
            toggleFreeze(card.id);
            snackbar.show(card.frozen ? 'Card unfrozen' : 'Card frozen', {
              actionLabel: 'Undo',
              onAction: () => toggleFreeze(card.id),
            });
          }}
          trackColor={{ true: colors.warning }}
          thumbColor="#fff"
        />
      </Card>

      {/* Channel controls */}
      <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs }}>
        WHERE THIS CARD WORKS
      </Txt>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ChannelRow card={card} channel="online" icon="web" label="Online purchases" onToggle={toggleChannel} />
        <Divider />
        <ChannelRow card={card} channel="international" icon="earth" label="International" onToggle={toggleChannel} />
        <Divider />
        <ChannelRow card={card} channel="atm" icon="cash" label="ATM withdrawals" onToggle={toggleChannel} />
        <Divider />
        <ChannelRow card={card} channel="tap" icon="contactless-payment" label="Tap to pay" onToggle={toggleChannel} />
      </Card>

      {/* Limit */}
      <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs }}>
        SPEND LIMIT
      </Txt>
      <Card>
        <View style={styles.limitRow}>
          <Txt variant="caption" color={colors.textSecondary}>
            Monthly limit (R)
          </Txt>
          <TextInput
            value={limitText}
            onChangeText={setLimitText}
            keyboardType="number-pad"
            onBlur={applyLimit}
            style={styles.limitInput}
          />
        </View>
        <View style={styles.stepRow}>
          {[500, 1000, 5000, 25000].map((v) => (
            <Pressable
              key={v}
              onPress={() => {
                setLimitText(String(v));
                setCardLimit(card.id, v * 100);
              }}
              style={[styles.stepChip, Math.round(card.limitCents / 100) === v && styles.stepChipActive]}
            >
              <Txt variant="caption" color={Math.round(card.limitCents / 100) === v ? colors.onBrand : colors.textSecondary}>
                R{v >= 1000 ? `${v / 1000}k` : v}
              </Txt>
            </Pressable>
          ))}
        </View>
      </Card>

      {card.virtual && (
        <PrimaryButton
          label="Kill this virtual card"
          variant="danger"
          icon="delete-outline"
          onPress={() => {
            killCard(card.id);
            snackbar.show(`${card.label} killed — instantly declined`);
            router.back();
          }}
        />
      )}
    </Screen>
  );
}

function ChannelRow({
  card,
  channel,
  icon,
  label,
  onToggle,
}: {
  card: CardModel;
  channel: keyof CardModel['channels'];
  icon: IconName;
  label: string;
  onToggle: (id: string, ch: keyof CardModel['channels']) => void;
}) {
  return (
    <View style={styles.channelRow}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 }}>
        <Icon name={icon} size={22} color={colors.textSecondary} />
        <Txt variant="bodyStrong">{label}</Txt>
      </View>
      <Switch value={card.channels[channel]} onValueChange={() => onToggle(card.id, channel)} trackColor={{ true: colors.brand }} thumbColor="#fff" />
    </View>
  );
}

const styles = StyleSheet.create({
  face: { ...StyleSheet.absoluteFill, backfaceVisibility: 'hidden' },
  back: {},
  backInner: { flex: 1, borderRadius: radius.lg, padding: spacing.lg, justifyContent: 'space-between' },
  magstripe: { height: 40, backgroundColor: 'rgba(0,0,0,0.55)', marginHorizontal: -spacing.lg },
  cvvBlock: { alignItems: 'flex-end' },
  ringTrack: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' },
  ringFill: { height: 6, borderRadius: 3, backgroundColor: '#fff' },
  iconChip: { width: 42, height: 42, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  channelRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: spacing.lg },
  limitRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  limitInput: {
    minWidth: 100,
    textAlign: 'right',
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 4,
  },
  stepRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  stepChip: { paddingHorizontal: spacing.lg, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceHigh, borderWidth: 1, borderColor: colors.border },
  stepChipActive: { backgroundColor: colors.brand, borderColor: colors.brand },
});
