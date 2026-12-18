import React from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import { useScale } from '../scale';

export const PROGRESS_SEGMENTS = 31;

/**
 * Figma "Progress Bar" (279.4 x 45.8, white 5 stroke, r22.9).
 * Segments 1..step are filled purple and segment `step` is yellow.
 */
export function ProgressBar({ step, x = 112, y = 34.1 }: { step: number; x?: number; y?: number }) {
  const s = useScale();
  const current = Math.max(0, Math.min(PROGRESS_SEGMENTS, Math.round(step)));
  const segs = [];
  for (let i = 1; i <= PROGRESS_SEGMENTS; i++) {
    let left: number;
    let width: number;
    if (i === 1) {
      left = 0;
      width = 16.5;
    } else if (i === PROGRESS_SEGMENTS) {
      left = 249.2;
      width = 16.2;
    } else {
      left = 17.2 + 8 * (i - 2);
      width = 7.3;
    }
    const color = i === current ? colors.yellow : i < current ? colors.purple : colors.lightPurple;
    segs.push(
      <View
        key={i}
        style={{ position: 'absolute', left: left * s, top: 0, width: width * s, height: 30.7 * s, backgroundColor: color }}
      />,
    );
  }
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: PROGRESS_SEGMENTS, now: current }}
      style={{
        position: 'absolute',
        left: x * s,
        top: y * s,
        width: 279.4 * s,
        height: 45.8 * s,
        borderRadius: 22.9 * s,
        borderWidth: 5 * s,
        borderColor: colors.white,
      }}
    >
      <View
        style={{
          position: 'absolute',
          left: 1.5 * s,
          top: 2.5 * s,
          width: 265.4 * s,
          height: 30.7 * s,
          borderRadius: 15.35 * s,
          overflow: 'hidden',
        }}
      >
        {segs}
      </View>
    </View>
  );
}
