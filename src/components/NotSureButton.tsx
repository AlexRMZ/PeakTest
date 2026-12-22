import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Box } from '../types';
import { boxStyle, useScale } from '../scale';
import { colors, fonts } from '../theme';
import { Tap } from './Tap';

/** Figma "Not Sure Button" (180x44): a real answer, chosen instead of a date or a number. */
export function NotSureButton({ b, selected, onPress }: { b: Box; selected: boolean; onPress: () => void }) {
  const s = useScale();
  return (
    <Tap
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel="I’m not sure"
      haptic="selection"
      shade={22 * s}
      onPress={onPress}
      style={boxStyle(b, s)}
    >
      <View
        pointerEvents="none"
        style={{
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 22 * s,
          borderWidth: 2 * s,
          borderColor: selected ? colors.ink : colors.lavender,
          backgroundColor: selected ? colors.cardSelected : colors.white,
        }}
      >
        {selected && (
          <View style={{ position: 'absolute', left: 14 * s, top: 12 * s }}>
            <Svg width={16 * s} height={16 * s} viewBox="0 0 24 24">
              <Path d="M4 12.5 L9.5 18 L20 6.5" stroke={colors.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </View>
        )}
        <Text allowFontScaling={false} style={{ fontFamily: fonts.bold, fontSize: 17 * s, lineHeight: 21 * s, color: colors.ink }}>
          I’m not sure
        </Text>
      </View>
    </Tap>
  );
}
