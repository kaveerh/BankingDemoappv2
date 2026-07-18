import React, { useMemo } from 'react';
import { View } from 'react-native';

/**
 * A deterministic QR-style block generated from a seed string. Not a real,
 * scannable QR — a visual stand-in for the demo (avoids a native QR dependency).
 */
export function FauxQr({ value, size = 160, cells = 21 }: { value: string; size?: number; cells?: number }) {
  const grid = useMemo(() => buildGrid(value, cells), [value, cells]);
  const cell = size / cells;
  return (
    <View style={{ width: size, height: size, flexDirection: 'row', flexWrap: 'wrap' }}>
      {grid.map((on, i) => (
        <View key={i} style={{ width: cell, height: cell, backgroundColor: on ? '#0E1413' : '#fff' }} />
      ))}
    </View>
  );
}

function buildGrid(seed: string, n: number): boolean[] {
  // xorshift-ish PRNG seeded from the string
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
  const grid: boolean[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      grid.push(rand() > 0.5);
    }
  }
  // Finder patterns in three corners for a QR look
  const stamp = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const border = x === 0 || x === 6 || y === 0 || y === 6;
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[(oy + y) * n + (ox + x)] = border || core;
      }
    }
  };
  stamp(0, 0);
  stamp(n - 7, 0);
  stamp(0, n - 7);
  return grid;
}
