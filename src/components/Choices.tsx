import React from "react";
import { Text, View } from "react-native";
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
}: {
  b: Box;
  selected: boolean;
  label?: string;
  onPress?: () => void;
}) {
  const s = useScale();
  const d = b[2] * s;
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
}) {
  const s = useScale();
  return (
    <Tap
      accessibilityRole={single ? 'radio' : 'checkbox'}
      accessibilityState={single ? { selected } : { checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      navigates={navigates}
      haptic="selection"
      hitSlop={minHitSlop(b, s)}
      style={boxStyle(b, s)}
    >
      {({ pressed }) => (
        <>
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
        </>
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

export function DidYouKnowToggle({
  b,
  value,
  onChange,
}: {
  b: Box;
  value: "really" | "knew";
  onChange: (v: "really" | "knew") => void;
}) {
  return (
    <SegmentToggle
      b={b}
      width={263}
      height={45.4}
      track={colors.plum}
      stroke={2.4}
      highlight={[
        { x: 119, w: 83.1, color: colors.lightPurple },
        { x: 121.7, w: 140.6, color: colors.purple },
      ]}
      left={{ text: "REALLY?", x: 21.6, y: 9.1, w: 84 }}
      right={{ text: "I KNEW IT!", x: 140.6, y: 8.8, w: 103 }}
      fontSize={20}
      value={value === "knew" ? "right" : "left"}
      onChange={(v) => onChange(v === "right" ? "knew" : "really")}
    />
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
