import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radius, spacing, type } from '../design/theme';

/** Single icon family for the whole app (design-system rule R1). */
export type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Icon({ name, size = 24, color = colors.textPrimary }: { name: IconName; size?: number; color?: string }) {
  return <MaterialCommunityIcons name={name} size={size} color={color} />;
}

export function Txt({
  children,
  variant = 'body',
  color = colors.textPrimary,
  style,
  numberOfLines,
}: {
  children: React.ReactNode;
  variant?: keyof typeof type;
  color?: string;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
}) {
  return (
    <Text numberOfLines={numberOfLines} style={[type[variant], { color }, style as TextStyle]}>
      {children}
    </Text>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[styles.card, style as ViewStyle]}>{children}</View>;
}

export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
  icon,
  variant = 'brand',
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  variant?: 'brand' | 'accent' | 'ghost' | 'danger';
}) {
  const bg =
    variant === 'accent' ? colors.accent : variant === 'danger' ? colors.danger : variant === 'ghost' ? 'transparent' : colors.brand;
  const fg = variant === 'accent' ? colors.onAccent : variant === 'ghost' ? colors.brandBright : colors.onBrand;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        variant === 'ghost' && { borderWidth: 1.5, borderColor: colors.border },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.btnInner}>
          {icon && <Icon name={icon} size={20} color={fg} />}
          <Text style={[type.bodyStrong, { color: fg }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** Quick-action tile for the Home grid. Label is capped to two words, never wraps. */
export function PrimaryTile({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.7 }]}>
      <View style={styles.tileIcon}>
        <Icon name={icon} size={24} color={colors.brandBright} />
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.tileLabel}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Standard list row (router rows, settings, beneficiaries). */
export function ListRow({
  icon,
  title,
  subtitle,
  right,
  onPress,
  tint = colors.brandBright,
}: {
  icon?: IconName;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  tint?: string;
}) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [styles.row, pressed && onPress && { backgroundColor: colors.surfaceHigh }]}>
      {icon && (
        <View style={[styles.rowIcon, { backgroundColor: tint + '22' }]}>
          <Icon name={icon} size={22} color={tint} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={[type.bodyStrong, { color: colors.textPrimary }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={1} style={[type.caption, { color: colors.textSecondary, marginTop: 2 }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ?? (onPress ? <Icon name="chevron-right" size={22} color={colors.textMuted} /> : null)}
    </Pressable>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

export function Chip({ label, tint = colors.brandBright }: { label: string; tint?: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: tint + '22' }]}>
      <Text style={[type.caption, { color: tint }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btn: {
    height: 54,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tile: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tileIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileLabel: {
    ...type.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 76,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    minHeight: 56,
  },
  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: spacing.lg },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
});
