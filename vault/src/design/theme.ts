/**
 * Vault design tokens — the single source of truth for the design system.
 * Mirrors the spec: brand seed #0B6E66 (teal), accent #F2740D (orange),
 * dark theme default. Every screen/component must pull colour, spacing and
 * type from here — nothing hard-codes a hex value elsewhere.
 */

export const palette = {
  teal: '#0B6E66',
  tealBright: '#12A093',
  orange: '#F2740D',
  orangeSoft: '#FF8A3D',
  green: '#2FA36B',
  red: '#E5484D',
  amber: '#F2B705',
};

export const colors = {
  brand: palette.teal,
  brandBright: palette.tealBright,
  accent: palette.orange,
  success: palette.green,
  danger: palette.red,
  warning: palette.amber,

  // Dark theme (default)
  bg: '#0E1413',
  surface: '#151D1C',
  surfaceAlt: '#1C2726',
  surfaceHigh: '#233130',
  border: '#2A3A38',
  overlay: 'rgba(0,0,0,0.6)',

  textPrimary: '#F3F7F6',
  textSecondary: '#A7B8B5',
  textMuted: '#6E827F',
  onBrand: '#FFFFFF',
  onAccent: '#1A0F03',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12, // gap between cards
  lg: 16, // screen margins
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
};

export const type = {
  titleLarge: { fontSize: 22, fontWeight: '700' as const, letterSpacing: 0.2 },
  titleMedium: { fontSize: 18, fontWeight: '700' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  bodyStrong: { fontSize: 16, fontWeight: '600' as const },
  label: { fontSize: 14, fontWeight: '500' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  amount: { fontSize: 34, fontWeight: '800' as const, letterSpacing: 0.5 },
};

/** Format cents into South African Rand, e.g. 150000 -> "R1 500.00". */
export function formatRand(cents: number, withSymbol = true): string {
  const negative = cents < 0;
  const abs = Math.abs(cents);
  const rands = Math.floor(abs / 100);
  const decimals = String(abs % 100).padStart(2, '0');
  // Space thousands separator (SA convention)
  const grouped = String(rands).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${negative ? '-' : ''}${withSymbol ? 'R' : ''}${grouped}.${decimals}`;
}

/** Copy-clean account number: digits only, no leading zeros (spec anti-pattern rule). */
export function cleanAccountNumber(raw: string): string {
  return raw.replace(/\D/g, '').replace(/^0+/, '');
}

/** Mask an account number for display: show last 4. */
export function maskAccount(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return `•••• ${digits.slice(-4)}`;
}
