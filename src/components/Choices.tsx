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
  onPress,
}: {
  b: Box;
  checked: boolean;
  label?: string;
  onPress?: () => void;
}) {
  const s = useScale();
  return (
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
  );
}

type Segment = { x: number; w: number; color: string };
type SideLabel = { text: string; x: number; y: number; w: number };

/**
 * Two-option pill used by "Yes No Toggle", "Button / Did You Know" and the PM2 TRUE/FALSE toggle.
 * The highlighted side is the selected one; the design shows the right side selected.
 */
function SegmentToggle({
  b,
  width,
  height,
  track,
  stroke,
  highlight,
  left,
  right,
  fontSize,
  value,
  onChange,
}: {
  b: Box;
  width: number;
  height: number;
  track: string;
  stroke: number;
  highlight: Segment[];
  left: SideLabel;
  right: SideLabel;
  fontSize: number;
  value: "left" | "right";
  onChange: (v: "left" | "right") => void;
}) {
  const s = useScale();
  const k = (b[2] / width) * s;
  const segs =
    value === "right"
      ? highlight
      : highlight.map((h) => ({ ...h, x: width - h.x - h.w }));
  const label = (l: SideLabel, side: "left" | "right") => (
    <Tap
      key={side}
      accessibilityRole="radio"
      accessibilityState={{ selected: value === side }}
      accessibilityLabel={l.text}
      haptic="selection"
      shrink={false}
      onPress={() => onChange(side)}
      style={{
        position: "absolute",
        left: side === "left" ? 0 : (width / 2) * k,
        top: 0,
        width: (width / 2) * k,
        height: height * k,
      }}
    />
  );
  return (
    <View style={[boxStyle(b, s)]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: width * k,
          height: height * k,
          borderRadius: (height / 2) * k,
          backgroundColor: track,
          borderColor: colors.white,
          borderWidth: stroke * k,
          overflow: "hidden",
        }}
      />
      {segs.map((h, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: h.x * k,
            top: 0.4 * k,
            width: h.w * k,
            height: (height - 1.5) * k,
            borderRadius: ((height - 1.5) / 2) * k,
            backgroundColor: h.color,
          }}
        />
      ))}
      {[left, right].map((l, i) => (
        <Text
          key={i}
          allowFontScaling={false}
          style={{
            position: "absolute",
            left: (l.x - 4) * k,
            top: l.y * k,
            width: (l.w + 8) * k,
            textAlign: "center",
            fontFamily: fonts.bold,
            fontSize: fontSize * k,
            lineHeight: Math.round(fontSize * 1.25) * k,
            color: colors.white,
          }}
        >
          {l.text}
        </Text>
      ))}
      {label(left, "left")}
      {label(right, "right")}
    </View>
  );
}

export function YesNoToggle({
  b,
  value,
  onChange,
  labels,
}: {
  b: Box;
  value: "no" | "yes";
  onChange: (v: "no" | "yes") => void;
  labels?: { no?: string; yes?: string };
}) {
  return (
    <SegmentToggle
      b={b}
      width={178.2}
      height={45.5}
      track={colors.plum}
      stroke={2}
      highlight={[
        { x: 82.7, w: 94.2, color: colors.lightPurple },
        { x: 86.8, w: 90.1, color: colors.purple },
      ]}
      left={{ text: labels?.no ?? "NO", x: 25.1, y: 5.5, w: 36 }}
      right={{ text: labels?.yes ?? "YES", x: 110.3, y: 5.1, w: 45 }}
      fontSize={24}
      value={value === "yes" ? "right" : "left"}
      onChange={(v) => onChange(v === "right" ? "yes" : "no")}
    />
  );
}

/**
 * Figma "Button / Did You Know": two separate, equal buttons, 12 apart.
 * Neither is picked at the start. The picked one fills purple and gets a check.
 */
export function DidYouKnowButtons({
  b,
  value,
  onChange,
}: {
  b: Box;
  value: "really" | "knew" | "";
  onChange: (v: "really" | "knew") => void;
}) {
  const s = useScale();
  const [x, y, w, h] = b;
  const each = (w - 12) / 2;
  return (
    <>
      {(["really", "knew"] as const).map((v, i) => {
        const on = value === v;
        const text = v === "really" ? "REALLY?" : "I KNEW IT!";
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
                fontSize: 20 * s,
                lineHeight: autoLineHeight(20) * s,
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

export function TrueFalseToggle({
  b,
  value,
  onChange,
}: {
  b: Box;
  value: "true" | "false";
  onChange: (v: "true" | "false") => void;
}) {
  return (
    <SegmentToggle
      b={b}
      width={196}
      height={45}
      track={colors.purple}
      stroke={2.1}
      highlight={[
        { x: 97, w: 80, color: "#d179aa" },
        { x: 99, w: 97, color: colors.plum },
      ]}
      left={{ text: "TRUE", x: 20, y: 7, w: 60 }}
      right={{ text: "FALSE", x: 114, y: 7, w: 68 }}
      fontSize={24}
      value={value === "false" ? "right" : "left"}
      onChange={(v) => onChange(v === "right" ? "false" : "true")}
    />
  );
}
