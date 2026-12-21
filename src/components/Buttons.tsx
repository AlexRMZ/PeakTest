import React from 'react';
import { Text } from 'react-native';
import { Spinner, Tap } from './Tap';
import type { Box } from '../types';
import { boxStyle, useScale } from '../scale';
import { colors, fonts } from '../theme';

type Variant = {
  bg: string;
  pressed: string;
  radius: number | 'pill';
  text: string;
  size: number;
  stroke?: [string, number];
};

/** Button variants from the Components page. */
export const BUTTONS: Record<string, Variant> = {
  'Button / Login': { bg: colors.purple, pressed: colors.purplePressed, radius: 'pill', text: colors.white, size: 24, stroke: [colors.white, 1.7] },
  'Button / Confirm': { bg: colors.purple, pressed: colors.purplePressed, radius: 25, text: colors.white, size: 32 },
  'Button / Pill White': { bg: '#fefefe', pressed: '#ede4ee', radius: 26, text: colors.ink, size: 24 },
  'Button / Save': { bg: colors.save, pressed: colors.savePressed, radius: 21, text: colors.white, size: 20 },
  'Button / View All Plans': { bg: colors.card, pressed: colors.cardSelected, radius: 16, text: colors.lightPurple, size: 15 },
  'Tour / Pink': { bg: '#a14876', pressed: '#8a3c64', radius: 16, text: colors.white, size: 20 },
  'Tour / Purple': { bg: colors.deepPlum, pressed: '#45173d', radius: 16, text: colors.white, size: 20 },
};

export function FigmaButton({
  kind,
  b,
  label,
  onPress,
  disabled,
  navigates,
  loading,
}: {
  kind: keyof typeof BUTTONS | string;
  b: Box;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  /** Moves to another screen: show busy after one tap. */
  navigates?: boolean;
  /** Saving or sending: label hidden, spinner shown, taps ignored. */
  loading?: boolean;
}) {
  const s = useScale();
  const v = BUTTONS[kind] ?? BUTTONS['Button / Confirm'];
  const radius = v.radius === 'pill' ? (b[3] / 2) * s : v.radius * s;
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      navigates={navigates}
      loading={loading}
      style={({ pressed }) => [
        boxStyle(b, s),
        {
          backgroundColor: pressed ? v.pressed : v.bg,
          borderRadius: radius,
          borderWidth: v.stroke ? v.stroke[1] * s : 0,
          borderColor: v.stroke?.[0],
          alignItems: 'center',
          justifyContent: 'center',
        },
      ]}
    >
      {loading ? (
        <Spinner size={20 * s} color={v.bg === '#fefefe' ? colors.purple : colors.white} />
      ) : (
        <Text
          allowFontScaling={false}
          style={{ fontFamily: fonts.bold, fontSize: v.size * s, lineHeight: Math.round(v.size * 1.25) * s, color: v.text, textAlign: 'center' }}
        >
          {label}
        </Text>
      )}
    </Tap>
  );
}
