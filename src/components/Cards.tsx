import React from 'react';
import { Text, View } from 'react-native';
import { Tap } from './Tap';
import type { Box } from '../types';
import { boxStyle, useScale } from '../scale';
import { colors, fonts } from '../theme';

function T({
  children,
  x,
  y,
  size,
  color = colors.black,
  w,
  align = 'left',
  s,
}: {
  children: React.ReactNode;
  x: number;
  y: number;
  size: number;
  color?: string;
  w?: number;
  align?: 'left' | 'center';
  s: number;
}) {
  return (
    <Text
      allowFontScaling={false}
      style={{
        position: 'absolute',
        left: x * s,
        top: y * s,
        width: w ? w * s : undefined,
        textAlign: align,
        fontFamily: fonts.bold,
        fontSize: size * s,
        lineHeight: Math.round(size * 1.25) * s,
        color,
      }}
    >
      {children}
    </Text>
  );
}

/** Figma "Info Card" (319x84): #faf7f7, r16, Bold 12 black at 42% opacity, centered. */
export function InfoCard({ b, text }: { b: Box; text: string }) {
  const s = useScale();
  return (
    <View
      style={[
        boxStyle(b, s),
        { backgroundColor: colors.card, borderRadius: 16 * s, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 * s },
      ]}
    >
      <Text
        allowFontScaling={false}
        style={{ fontFamily: fonts.bold, fontSize: 12 * s, lineHeight: 15 * s, color: 'rgba(0,0,0,0.42)', textAlign: 'center' }}
      >
        {text}
      </Text>
    </View>
  );
}

/**
 * Figma "Plan Card". Standard: 320x92 card. Featured: 105 tall, with the "MOST POPULAR" tag on top
 * and a green discount label. Selected: #eee9f6 fill and #37273d 3 stroke.
 */
export function PlanCard({
  b,
  featured,
  selected,
  tx,
  onPress,
}: {
  b: Box;
  featured: boolean;
  selected: boolean;
  tx: Record<string, string>;
  onPress?: () => void;
}) {
  const s = useScale();
  const top = featured ? 13 : 0;
  return (
    <Tap
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${tx['Plan Name'] ?? ''} ${tx['Price'] ?? ''}`}
      haptic="selection"
      onPress={onPress}
      style={boxStyle(b, s)}
    >
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: top * s,
          width: b[2] * s,
          height: (b[3] - top) * s,
          backgroundColor: selected ? colors.cardSelected : colors.card,
          borderColor: selected ? colors.ink : colors.focus,
          borderWidth: (selected ? 3 : 2) * s,
          borderRadius: 14 * s,
        }}
      />
      {featured && (
        <>
          <View
            style={{
              position: 'absolute',
              left: 2 * s,
              top: 0,
              width: 173 * s,
              height: 32 * s,
              borderRadius: 16 * s,
              backgroundColor: colors.focus,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text allowFontScaling={false} style={{ fontFamily: fonts.bold, fontSize: 18 * s, color: colors.white }}>
              {tx['Tag Label'] ?? 'MOST POPULAR'}
            </Text>
          </View>
          <View
            style={{
              position: 'absolute',
              left: 168 * s,
              top: 39.5 * s,
              width: 132 * s,
              height: 29 * s,
              borderRadius: 15 * s,
              backgroundColor: colors.mint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text allowFontScaling={false} style={{ fontFamily: fonts.bold, fontSize: 14 * s, color: '#070207' }}>
              {tx['Discount Label']}
            </Text>
          </View>
          <T s={s} x={20} y={top + 21} size={22}>
            {tx['Plan Name']}
          </T>
          <T s={s} x={20} y={76.5} size={13}>
            {tx['Price']}
          </T>
          <T s={s} x={199} y={76.5} size={13}>
            {tx['Per Month']}
          </T>
        </>
      )}
      {!featured && (
        <>
          <T s={s} x={20} y={21} size={22}>
            {tx['Plan Name']}
          </T>
          <T s={s} x={20} y={58} size={15}>
            {tx['Price']}
          </T>
        </>
      )}
    </Tap>
  );
}

/** Figma "Free Trial Toggle" (312x50): label + 42x20 switch at (256,15). */
export function FreeTrialToggle({
  b,
  on,
  tx,
  onToggle,
}: {
  b: Box;
  on: boolean;
  tx: Record<string, string>;
  onToggle: () => void;
}) {
  const s = useScale();
  return (
    <Tap
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel="14 day free trial"
      haptic="selection"
      onPress={onToggle}
      style={[boxStyle(b, s), { backgroundColor: colors.card, borderRadius: 16 * s }]}
    >
      {on ? (
        <T s={s} x={14} y={17} size={11} color={colors.pink}>
          Free 14 day trial enabled.
        </T>
      ) : (
        <Text
          allowFontScaling={false}
          style={{ position: 'absolute', left: 14 * s, top: 17 * s, fontFamily: fonts.bold, fontSize: 11 * s, lineHeight: 14 * s }}
        >
          <Text style={{ color: colors.black }}>{(tx['Prompt'] ?? 'Not sure yet?') + ' '}</Text>
          <Text style={{ color: colors.pink }}>Enable 14 day free trial.</Text>
        </Text>
      )}
      <View
        style={{
          position: 'absolute',
          left: 256 * s,
          top: 15 * s,
          width: 42 * s,
          height: 20 * s,
          borderRadius: 10 * s,
          backgroundColor: on ? colors.pink : colors.sand,
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: (on ? 24 : 2) * s,
            top: 2 * s,
            width: 16 * s,
            height: 16 * s,
            borderRadius: 8 * s,
            backgroundColor: colors.white,
          }}
        />
      </View>
    </Tap>
  );
}
