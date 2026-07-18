import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../design/theme';
import { Card as CardModel } from '../data/types';
import { Chip, Icon, Txt } from './ui';

/** Front face of a bank card. Used on the Cards list and detail flip. */
export function CardVisual({ card, cvv }: { card: CardModel; cvv?: string }) {
  return (
    <LinearGradient
      colors={[card.colorFrom, card.colorTo]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, card.frozen && styles.frozen]}
    >
      <View style={styles.topRow}>
        <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
          <Txt variant="bodyStrong" color="#fff">
            {card.label}
          </Txt>
          {card.virtual && <Chip label="Virtual" tint="#fff" />}
        </View>
        {card.frozen ? <Icon name="snowflake" size={22} color="#fff" /> : <Icon name="contactless-payment" size={22} color="#fff" />}
      </View>

      <Icon name="integrated-circuit-chip" size={34} color="rgba(255,255,255,0.85)" />

      <Txt variant="titleMedium" color="#fff" style={styles.number}>
        {`••••  ••••  ••••  ${card.last4}`}
      </Txt>

      <View style={styles.bottomRow}>
        <View>
          <Txt variant="caption" color="rgba(255,255,255,0.7)">
            Expires
          </Txt>
          <Txt variant="label" color="#fff">
            {card.expiry}
          </Txt>
        </View>
        {cvv ? (
          <View>
            <Txt variant="caption" color="rgba(255,255,255,0.7)">
              CVV
            </Txt>
            <Txt variant="label" color="#fff">
              {cvv}
            </Txt>
          </View>
        ) : null}
        <Txt variant="bodyStrong" color="#fff" style={{ fontStyle: 'italic' }}>
          {card.network}
        </Txt>
      </View>

      {card.frozen && (
        <View style={styles.frozenOverlay}>
          <Chip label="Frozen" tint="#fff" />
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 200,
    borderRadius: radius.lg,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  frozen: { opacity: 0.85 },
  frozenOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10,20,20,0.35)',
    borderRadius: radius.lg,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  number: { letterSpacing: 2 },
  bottomRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
});
