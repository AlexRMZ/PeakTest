import React from 'react';
import { View } from 'react-native';
import { Tap } from './Tap';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';
import { useScale } from '../scale';

const ARROW =
  'M1.65 11.19 L14.19 11.19 L9.12 16.26 C8.47 16.91 8.47 17.95 9.12 18.6 C9.77 19.25 10.81 19.25 11.46 18.6 L19.35 10.71 C19.95 10.11 20 9.15 19.46 8.5 C19.35 8.37 19.78 8.81 11.46 0.49 C10.81 -0.16 9.77 -0.16 9.12 0.49 C8.47 1.13 8.47 2.18 9.12 2.83 L14.19 7.9 L1.65 7.9 C0.74 7.9 0 8.64 0 9.55 C0 10.46 0.74 11.2 1.65 11.2 Z';

type Props = {
  direction: 'next' | 'back';
  x: number;
  y: number;
  /** Design size of the button, 40 for Back/Next; the Date Picker uses 32. */
  size?: number;
  disabled?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Moves to another screen (default). The Date Picker's month arrows don't. */
  navigates?: boolean;
};

/** Figma "Back Button" / "Next Button": 40x40, purple circle with a white ring and arrow. */
export function ArrowButton({ direction, x, y, size = 40, disabled, onPress, accessibilityLabel, navigates = true }: Props) {
  const s = useScale();
  const k = (size / 40) * s;
  const d = 36.3 * k;
  return (
    <Tap
      navigates={navigates}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (direction === 'next' ? 'Next' : 'Back')}
      disabled={disabled}
      onPress={onPress}
      hitSlop={10 * s}
      style={{ position: 'absolute', left: x * s, top: y * s, width: size * s, height: size * s }}
    >
      {({ pressed }) => (
        <View
          style={{
            position: 'absolute',
            left: 2 * k - 3.5 * k,
            top: 1.7 * k - 3.5 * k,
            width: d + 7 * k,
            height: d + 7 * k,
            borderRadius: (d + 7 * k) / 2,
            backgroundColor: pressed ? '#d1d1d1' : colors.white,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: d,
              height: d,
              borderRadius: d / 2,
              backgroundColor: colors.purple,
              alignItems: 'center',
              justifyContent: 'center',
              transform: direction === 'back' ? [{ rotate: '180deg' }] : undefined,
            }}
          >
            <Svg width={19.8 * k} height={19.1 * k} viewBox="0 0 19.8 19.1">
              <Path d={ARROW} fill={colors.white} />
            </Svg>
          </View>
        </View>
      )}
    </Tap>
  );
}
