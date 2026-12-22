import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Tap } from "./Tap";
import Svg, { Path } from "react-native-svg";
import type { Box } from "../types";
import { boxStyle, minHitSlop, useScale } from "../scale";
import { autoLineHeight, colors, fonts } from "../theme";

/** Figma "Radio Button": a filled dot, purple when selected, lavender when not. */
export function RadioButton({
  b,
  selected,
  label,
  onPress,
  area,
}: {
  b: Box;
  selected: boolean;
  label?: string;
  onPress?: () => void;
  /** The whole row, when a tap anywhere in it picks this answer. */
  area?: Box;
}) {
  const s = useScale();
  const d = b[2] * s;
  if (area) {
    return (
      <Tap
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={label}
        haptic="selection"
        shade={12 * s}
        shrink={false}
        onPress={onPress}
        style={boxStyle(area, s)}
      >
        <View
          style={{
            position: "absolute",
            left: (b[0] - area[0]) * s,
            top: (b[1] - area[1]) * s,
            width: d,
            height: b[3] * s,
            borderRadius: d / 2,
            backgroundColor: selected ? colors.purple : colors.lavender,
          }}
        />
      </Tap>
    );
  }
  return (
    <Tap
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      haptic="selection"
      onPress={onPress}
      hitSlop={minHitSlop(b, s)}
      style={[
        boxStyle(b, s),
        {
          borderRadius: d / 2,
          backgroundColor: selected ? colors.purple : colors.lavender,
        },
      ]}
    />
  );
}

/** Figma "Answer Option": a 22pt dot and a Cocon Bold label, each placed where the screen has it. */
export function AnswerOption({
  b,
  label,
  selected,
  single,
  onPress,
  navigates,
  dot = 0,
  text = [40, 1.5, b[2] - 40],
  size = 15,
  area,
}: {
  b: Box;
  label: string;
  selected: boolean;
  /** Top of the dot inside `b`. */
  dot?: number;
  /** The label's [x, y, width] inside `b`. */
  text?: [number, number, number];
  size?: number;
  /** Only one answer in the group can be picked. */
  single?: boolean;
  onPress?: () => void;
  /** Picking this answer moves to the next screen. */
  navigates?: boolean;
  /** The whole row, when a tap anywhere in it picks this answer. */
  area?: Box;
}) {
  const s = useScale();
  const inRow = area && {
    position: "absolute" as const,
    left: (b[0] - area[0]) * s,
    top: (b[1] - area[1]) * s,
    width: b[2] * s,
    height: b[3] * s,
  };
  return (
    <Tap
      accessibilityRole={single ? 'radio' : 'checkbox'}
      accessibilityState={single ? { selected } : { checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      navigates={navigates}
      haptic="selection"
      hitSlop={area ? undefined : minHitSlop(b, s)}
      shade={area ? 12 * s : undefined}
      shrink={!area}
      style={boxStyle(area ?? b, s)}
    >
      {({ pressed }) => (
        <View style={inRow ?? StyleSheet.absoluteFill}>
          <View
            style={{
              position: "absolute",
              left: 0,
              top: dot * s,
              width: 22 * s,
              height: 22 * s,
              borderRadius: 11 * s,
              backgroundColor: selected ? colors.purple : colors.lavender,
              overflow: "hidden",
            }}
          >
            {/* While pressed, the radio previews filled at 50%. */}
            {pressed && !selected && (
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: colors.purple,
                  opacity: 0.5,
                }}
              />
            )}
          </View>
          <Text
            allowFontScaling={false}
            style={{
              position: "absolute",
              left: text[0] * s,
              top: text[1] * s,
              // A little slack, so a line Figma kept whole never wraps.
              width: (text[2] + 3) * s,
              fontFamily: fonts.bold,
              fontSize: size * s,
              lineHeight: autoLineHeight(size) * s,
              color: colors.black,
            }}
          >
            {label}
          </Text>
        </View>
      )}
    </Tap>
  );
}

/** Figma "Checkbox": 45x45 field-colored box; shows a purple check when ticked. */
export function Checkbox({
  b,
  checked,
  label,
  reach = 0,
  onPress,
}: {
  b: Box;
  checked: boolean;
  label?: string;
  /** Design points to the right of the box (its words) that also toggle it. */
  reach?: number;
  onPress?: () => void;
}) {
  const s = useScale();
  return (
    <>
      {reach > 0 && (
        // The words beside the box toggle it too. hitSlop is not used: it does nothing on the web.
        <Tap accessible={false} shrink={false} haptic="selection" onPress={onPress} style={boxStyle([b[0] + b[2], b[1], reach, b[3]], s)} />
      )}
    <Tap
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      haptic="selection"
      onPress={onPress}
      style={[
        boxStyle(b, s),
        {
          backgroundColor: colors.field,
          borderColor: colors.lavender,
          borderWidth: 1 * s,
          borderRadius: 17.7 * s,
          alignItems: "center",
          justifyContent: "center",
        },
      ]}
    >
      {checked && (
        <Svg
          width={b[2] * 0.55 * s}
          height={b[3] * 0.55 * s}
          viewBox="0 0 24 24"
        >
          <Path
            d="M4 12.5 L9.5 18 L20 6.5"
            stroke={colors.purple}
            strokeWidth={3.4}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      )}
    </Tap>
    </>
  );
}

/**
 * A two-way question (NO / YES, TRUE / FALSE, REALLY? / I KNEW IT!): two separate, equal buttons,
 * 12 apart. Neither is picked at the start. The picked one fills purple and gets a check.
 * The words were approved by the company and come from Figma: don't change them.
 */
export function PairButtons<V extends string>({
  b,
  options,
  size,
  value,
  onChange,
}: {
  b: Box;
  options: readonly [{ value: V; text: string }, { value: V; text: string }];
  size: number;
  value: string;
  onChange: (v: V) => void;
}) {
  const s = useScale();
  const [x, y, w, h] = b;
  const each = (w - 12) / 2;
  return (
    <>
      {options.map(({ value: v, text }, i) => {
        const on = value === v;
        return (
          <Tap
            key={v}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={text}
            haptic="selection"
            shade={(h / 2) * s}
            onPress={() => onChange(v)}
            style={[
              boxStyle([x + i * (each + 12), y, each, h], s),
              {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6 * s,
                borderRadius: (h / 2) * s,
                borderWidth: 2 * s,
                borderColor: colors.purple,
                backgroundColor: on ? colors.purple : colors.white,
              },
            ]}
          >
            {on && (
              <Svg width={14 * s} height={14 * s} viewBox="0 0 14 14">
                <Path d="M2 7.5 L5.5 11 L12 3.5" stroke={colors.white} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            )}
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={{
                fontFamily: fonts.bold,
                fontSize: size * s,
                lineHeight: autoLineHeight(size) * s,
                color: on ? colors.white : colors.purple,
              }}
            >
              {text}
            </Text>
          </Tap>
        );
      })}
    </>
  );
}
