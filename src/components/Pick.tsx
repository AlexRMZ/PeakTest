import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Box } from '../types';
import { boxStyle, useScale } from '../scale';
import { colors } from '../theme';
import { Tap } from './Tap';

/**
 * An answer card drawn by the layers below it (goals, "How did you hear", plan list).
 * This is its tap area. When picked it gets the Plan Card's selected outline plus a check in the corner.
 */
export function Pick({
  b,
  label,
  selected,
  multi,
  tag,
  onPress,
}: {
  b: Box;
  label: string;
  selected: boolean;
  /** More than one card can be picked. */
  multi?: boolean;
  /**
   * The card has a tag sticking out on top, which is part of the button. It is drawn over this
   * tap area, so the outline sits just outside the card and passes behind the tag.
   */
  tag?: boolean;
  onPress: () => void;
}) {
  const s = useScale();
  const out = tag ? -2 * s : 0;
  return (
    <Tap
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={multi ? { checked: selected } : { selected }}
      accessibilityLabel={label}
      haptic="selection"
      shrink={false}
      shade={14 * s}
      onPress={onPress}
      hitSlop={tag ? { top: 14 * s } : undefined}
      style={boxStyle(b, s)}
    >
      {selected && (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', left: out, top: out, right: out, bottom: out, borderRadius: 14 * s - out, borderWidth: 3 * s - out, borderColor: colors.ink }}
        >
          {!tag && (
            <View
              style={{
                position: 'absolute',
                right: -11 * s,
                top: -11 * s,
                width: 28 * s,
                height: 28 * s,
                borderRadius: 14 * s,
                borderWidth: 2 * s,
                borderColor: colors.white,
                backgroundColor: colors.ink,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Svg width={16 * s} height={16 * s} viewBox="0 0 24 24">
                <Path d="M4 12.5 L9.5 18 L20 6.5" stroke={colors.white} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          )}
        </View>
      )}
    </Tap>
  );
}
