import React from 'react';
import { Text, View, type TextStyle, type ViewStyle } from 'react-native';
import type { Box, FontSpec } from '../types';
import { autoLineHeight, fonts } from '../theme';
import { useScale } from '../scale';

export function fontStyle(f: FontSpec, s: number): TextStyle {
  const family = f.fam === 'lato' ? fonts.lato : f.w === 'b' ? fonts.bold : fonts.regular;
  const lh = f.lh ? (f.lh.endsWith('%') ? (f.sz * parseFloat(f.lh)) / 100 : parseFloat(f.lh)) : autoLineHeight(f.sz);
  const ls = f.ls ? (f.ls.endsWith('%') ? (f.sz * parseFloat(f.ls)) / 100 : parseFloat(f.ls)) : undefined;
  return {
    fontFamily: family,
    fontSize: f.sz * s,
    lineHeight: lh * s,
    color: f.c,
    ...(ls !== undefined ? { letterSpacing: ls * s } : null),
    ...(f.up ? { textTransform: 'uppercase' as const } : null),
    ...(f.u ? { textDecorationLine: 'underline' as const } : null),
  };
}

const ALIGN: Record<string, TextStyle['textAlign']> = { C: 'center', R: 'right', J: 'justify' };

/** Small slack so native text measurement never wraps a line Figma kept on one line. */
const SLACK = 1.5;

/**
 * A Figma text layer drawn at its absolute bounds. Mixed-style layers render as nested spans.
 * Text never takes taps itself, so the card or button it is drawn on gets them.
 */
export function FigmaText({
  b,
  s: content,
  f,
  al,
  opacity,
}: {
  b: Box;
  s: string | [string, FontSpec][];
  f?: FontSpec;
  al?: 'C' | 'R' | 'J';
  opacity?: number;
}) {
  const s = useScale();
  const align = al ? ALIGN[al] : 'left';
  const left = align === 'center' ? b[0] - SLACK / 2 : align === 'right' ? b[0] - SLACK : b[0];
  const place: ViewStyle = {
    position: 'absolute',
    left: left * s,
    top: b[1] * s,
    width: (b[2] + SLACK) * s,
    opacity,
  };
  const base: TextStyle = { textAlign: align };
  if (typeof content === 'string') {
    return (
      <View pointerEvents="none" style={place}>
        <Text style={[fontStyle(f!, s), base]} allowFontScaling={false}>
          {content}
        </Text>
      </View>
    );
  }
  const first = content[0]?.[1];
  return (
    <View pointerEvents="none" style={place}>
      <Text style={[first ? fontStyle(first, s) : null, base]} allowFontScaling={false}>
        {content.map(([txt, st], i) => (
          <Text key={i} style={fontStyle(st, s)} allowFontScaling={false}>
            {txt}
          </Text>
        ))}
      </Text>
    </View>
  );
}
