import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Box } from '../types';
import { boxStyle, useScale } from '../scale';
import { colors } from '../theme';

const RING = 4;
const CHECK = 34;

/**
 * Figma "Button / Myself" when selected: a solid dark card with a white ring and a large check.
 * It covers the pale card; the screen draws the card's words in white on top.
 */
export function SelectedCard({ b }: { b: Box }) {
  const s = useScale();
  const [x, y, w, h] = b;
  // Figma centers the ring on the card's edge, so half of it sits outside.
  const box: Box = [x - RING / 2, y - RING / 2, w + RING, h + RING];
  return (
    <View
      pointerEvents="none"
      style={{ ...boxStyle(box, s), borderRadius: (14 + RING / 2) * s, borderWidth: RING * s, borderColor: colors.white, backgroundColor: colors.purple }}
    >
      <View
        style={{
          position: 'absolute',
          right: (14 - RING / 2) * s,
          top: ((h - RING - CHECK) / 2) * s,
          width: CHECK * s,
          height: CHECK * s,
          borderRadius: (CHECK / 2) * s,
          backgroundColor: colors.white,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Svg width={20 * s} height={16 * s} viewBox="0 0 20 16">
          <Path d="M2 8.5 L7.5 14 L18 2" stroke={colors.purple} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
    </View>
  );
}
