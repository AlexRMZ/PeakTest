import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { Box } from '../types';
import { boxStyle, useScale } from '../scale';
import { colors } from '../theme';

const OFFER_MS = 24 * 60 * 60 * 1000;

/** The offer starts the first time any plan screen is shown and is the same on all of them. In memory only. */
let endsAt: number | null = null;

function secondsLeft() {
  endsAt ??= Date.now() + OFFER_MS - 1000;
  return Math.max(0, Math.round((endsAt - Date.now()) / 1000));
}

/** Lit segments per digit: top, top right, bottom right, bottom, bottom left, top left, middle. */
const SEGMENTS = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
const W = 18;
const H = 32;
const T = 5.5;
const BARS: Box[] = [
  [1, 0, W - 2, T],
  [W - T, 1, T, H / 2 - 1],
  [W - T, H / 2, T, H / 2 - 1],
  [1, H - T, W - 2, T],
  [0, H / 2, T, H / 2 - 1],
  [0, 1, T, H / 2 - 1],
  [1, (H - T) / 2, W - 2, T],
];
/** Left edge of each digit and colon, as drawn in Figma. */
const DIGITS = [0, 22, 48, 70, 96, 117];
const COLONS = [42, 90];

/** Time left on the Premium offer, in the design's digital clock style. */
export function Countdown({ b }: { b: Box }) {
  const s = useScale();
  const [left, setLeft] = useState(secondsLeft);
  useEffect(() => {
    const t = setInterval(() => setLeft(secondsLeft()), 1000);
    return () => clearInterval(t);
  }, []);
  const parts = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60];
  const text = parts.map((n) => String(n).padStart(2, '0')).join('');
  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${parts[0]} hours ${parts[1]} minutes left`}
      pointerEvents="none"
      style={boxStyle(b, s)}
    >
      {DIGITS.map((x, i) =>
        BARS.map(
          (bar, k) =>
            SEGMENTS[Number(text[i])][k] === '1' && (
              <View
                key={`${i}-${k}`}
                style={[boxStyle([x + bar[0], bar[1], bar[2], bar[3]], s), { backgroundColor: colors.ink, borderRadius: (T / 2) * s }]}
              />
            ),
        ),
      )}
      {COLONS.map((x) =>
        [7, 20].map((y) => <View key={`${x}-${y}`} style={[boxStyle([x, y, 4.5, 4.5], s), { backgroundColor: colors.ink, borderRadius: 3 * s }]} />),
      )}
    </View>
  );
}
