import React, { useState } from 'react';
import { Platform, Text, TextInput, View, type TextStyle } from 'react-native';
import type { Box, FontSpec } from '../types';
import { boxStyle, useScale } from '../scale';
import { colors, fonts } from '../theme';
import { fontStyle } from './FigmaText';

const noOutline: TextStyle = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : {};

function keyboardFor(placeholder: string) {
  const p = placeholder.toLowerCase();
  if (p.includes('email')) return { keyboardType: 'email-address' as const, autoCapitalize: 'none' as const, autoComplete: 'email' as const };
  if (p.includes('code')) return { keyboardType: 'number-pad' as const, autoCapitalize: 'none' as const, autoComplete: 'one-time-code' as const };
  if (p.includes('name')) return { autoCapitalize: 'words' as const, autoComplete: 'name' as const };
  return {};
}

/**
 * Figma "Text Input" (320x64, r16).
 * Default: field fill + lavender 1 stroke. Focused: white + #7f6fa7 2 stroke. Error: #d9534f 2 + helper.
 */
export function TextField({
  b,
  placeholder,
  value,
  onChangeText,
  error,
}: {
  b: Box;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
}) {
  const s = useScale();
  const [focused, setFocused] = useState(false);
  const border = error ? { c: colors.error, w: 2 } : focused ? { c: colors.focus, w: 2 } : { c: colors.lavender, w: 1 };
  return (
    <View style={boxStyle(b, s)}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.lavender}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        allowFontScaling={false}
        {...keyboardFor(placeholder)}
        style={[
          {
            width: '100%',
            height: '100%',
            borderRadius: 16 * s,
            borderWidth: border.w * s,
            borderColor: border.c,
            backgroundColor: focused ? colors.white : colors.field,
            textAlign: 'center',
            fontFamily: fonts.bold,
            fontSize: 24 * s,
            color: colors.ink,
            paddingHorizontal: 12 * s,
          },
          noOutline,
        ]}
      />
      {!!error && (
        <Text
          allowFontScaling={false}
          style={{ position: 'absolute', left: 16 * s, top: 70 * s, fontFamily: fonts.bold, fontSize: 12 * s, color: colors.error }}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

/** Figma "Text Input / Code" (323x58): cream field, "ENTER CODE" in Bold 24 #f4c26f. */
export function CodeField({ b, value, onChangeText }: { b: Box; value: string; onChangeText: (v: string) => void }) {
  const s = useScale();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="ENTER CODE"
      placeholderTextColor="#f4c26f"
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      allowFontScaling={false}
      maxLength={8}
      {...keyboardFor('code')}
      style={[
        boxStyle(b, s),
        {
          backgroundColor: '#ffeed2',
          borderRadius: 25 * s,
          borderWidth: focused ? 2 * s : 0,
          borderColor: '#f4c26f',
          textAlign: 'center',
          fontFamily: fonts.bold,
          fontSize: 24 * s,
          color: colors.ink,
        },
        noOutline,
      ]}
    />
  );
}

/**
 * A field that is drawn in the design as a shape plus placeholder text (for example "ENTER YOUR NAME").
 * The drawn shape stays; this transparent input sits on top of it. With `overlay`, the input covers
 * a placeholder that is part of an illustration once the user starts typing.
 */
export function OverlayField({
  b,
  placeholder,
  f,
  overlay,
  value,
  onChangeText,
  secure,
}: {
  b: Box;
  placeholder: string;
  f: FontSpec;
  overlay?: string;
  value: string;
  onChangeText: (v: string) => void;
  secure?: boolean;
}) {
  const s = useScale();
  const inset = overlay ? 4 : 0;
  return (
    <TextInput
      value={value}
      secureTextEntry={secure}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={f.c}
      allowFontScaling={false}
      {...keyboardFor(placeholder || 'email')}
      style={[
        boxStyle([b[0] + inset, b[1] + inset, b[2] - inset * 2, b[3] - inset * 2], s),
        fontStyle({ ...f, c: colors.ink }, s),
        {
          lineHeight: undefined,
          textAlign: 'center',
          paddingHorizontal: 10 * s,
          borderRadius: ((b[3] - inset * 2) / 2) * s,
          backgroundColor: overlay && value ? overlay : 'transparent',
        },
        noOutline,
      ]}
    />
  );
}
