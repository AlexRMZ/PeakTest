import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';
import type { Box } from '../types';
import { boxStyle, useScale } from '../scale';
import { colors, fonts } from '../theme';
import { ArrowButton } from './ArrowButton';
import { Tap } from './Tap';

const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export type DateValue = { y: number; m: number; d: number };

export function formatDate(v: DateValue) {
  return `${v.m + 1}/${v.d}/${v.y}`;
}

/** Figma "Date Field" (304x71): white card, inner #e4e1ee field, Lato 16 centered. */
export function DateField({ b, value }: { b: Box; value?: DateValue }) {
  const s = useScale();
  return (
    <View
      style={[boxStyle(b, s), { backgroundColor: colors.white, borderColor: colors.lavender, borderWidth: 2 * s, borderRadius: 12 * s }]}
      accessible
      accessibilityLabel={value ? `Selected date ${formatDate(value)}` : 'No date selected'}
    >
      <View
        style={{
          position: 'absolute',
          left: 6 * s,
          top: 6 * s,
          width: (b[2] - 16) * s,
          height: (b[3] - 16) * s,
          backgroundColor: '#e4e1ee',
          borderRadius: 8 * s,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text allowFontScaling={false} style={{ fontFamily: fonts.lato, fontSize: 16 * s, color: '#3b3543' }}>
          {value ? formatDate(value) : 'Select a date'}
        </Text>
      </View>
    </View>
  );
}

/** Figma "Date Picker" (302x272): month header with arrows, weekday row and day grid. */
export function DatePicker({
  b,
  value,
  range,
  onChange,
}: {
  b: Box;
  value?: DateValue;
  /** Days that can be picked: up to today, or from today on. */
  range?: 'past' | 'future';
  onChange: (v: DateValue) => void;
}) {
  const s = useScale();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [view, setView] = useState({ y: value?.y ?? now.getFullYear(), m: value?.m ?? now.getMonth() });
  const first = new Date(view.y, view.m, 1).getDay();
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const weeks = Math.ceil((first + days) / 7);
  const rowStep = weeks > 5 ? 31 : 37.1;
  const shift = (delta: number) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };
  const cells = [];
  for (let day = 1; day <= days; day++) {
    const idx = first + day - 1;
    const col = idx % 7;
    const row = Math.floor(idx / 7);
    const selected = value?.y === view.y && value.m === view.m && value.d === day;
    const at = new Date(view.y, view.m, day).getTime();
    const off = (range === 'past' && at > today) || (range === 'future' && at < today);
    cells.push(
      <Tap
        key={day}
        shade={16 * s}
        haptic="selection"
        hitSlop={{ top: 5 * s, bottom: 5 * s }}
        accessibilityRole="button"
        disabled={off}
        accessibilityLabel={`${MONTHS[view.m]} ${day}, ${view.y}`}
        accessibilityState={{ selected }}
        onPress={() => onChange({ y: view.y, m: view.m, d: day })}
        style={{
          position: 'absolute',
          left: (12 + col * 40) * s,
          top: (76.3 + row * rowStep) * s,
          width: 40 * s,
          height: 34 * s,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected && (
          <View style={{ position: 'absolute', width: 32 * s, height: 32 * s, borderRadius: 16 * s, backgroundColor: colors.purple }} />
        )}
        <Text allowFontScaling={false} style={{ fontFamily: fonts.lato, fontSize: 17 * s, color: selected ? colors.white : colors.purple }}>
          {day}
        </Text>
      </Tap>,
    );
  }
  return (
    <View style={[boxStyle(b, s), { backgroundColor: colors.white, borderColor: colors.lavender, borderWidth: 2 * s, borderRadius: 14 * s }]}>
      <View style={{ position: 'absolute', left: -2 * s, top: -2 * s, width: b[2] * s, height: b[3] * s }}>
        <ArrowButton direction="back" x={12} y={8} size={32} onPress={() => shift(-1)} accessibilityLabel="Previous month" navigates={false} />
        <Text
          allowFontScaling={false}
          style={{
            position: 'absolute',
            left: 50 * s,
            top: 9 * s,
            width: 202 * s,
            textAlign: 'center',
            fontFamily: fonts.bold,
            fontSize: 24 * s,
            lineHeight: 30 * s,
            color: colors.save,
          }}
        >
          {view.y === (value?.y ?? now.getFullYear()) ? MONTHS[view.m] : `${MONTHS[view.m]} ${view.y}`}
        </Text>
        <ArrowButton direction="next" x={258} y={8} size={32} onPress={() => shift(1)} accessibilityLabel="Next month" navigates={false} />
        {WEEKDAYS.map((w, i) => (
          <Text
            key={w}
            allowFontScaling={false}
            style={{
              position: 'absolute',
              left: (12 + i * 40) * s,
              top: 47.6 * s,
              width: 40 * s,
              textAlign: 'center',
              fontFamily: fonts.regular,
              fontSize: 17 * s,
              color: colors.purple,
            }}
          >
            {w}
          </Text>
        ))}
        {cells}
      </View>
    </View>
  );
}

type WheelLook = {
  /** Outer card */
  card: { bg: string; border?: [string, number]; radius: number };
  /** Wheel area, relative to the card's top-left */
  inner: { x: number; y: number; w: number; h: number; bg: string; radius: number };
  row: number;
  band: { h: number; color: string };
  selected: { size: number; color: string };
  other: { size: number; color: string };
};

/** Figma "Number Picker Card" (308x317): used on D15/D16 and their Tracking twins. */
const NUMBER_CARD: WheelLook = {
  card: { bg: colors.white, border: [colors.lavender, 3], radius: 14 },
  inner: { x: 14, y: 16, w: 280, h: 285, bg: '#e3dfee', radius: 6 },
  row: 46,
  band: { h: 52, color: '#eff0f2' },
  selected: { size: 40, color: colors.black },
  other: { size: 36, color: '#6e6e73' },
};

/** D7 year of birth: white card with a compact wheel, as drawn in the file. */
const YEAR_CARD: WheelLook = {
  card: { bg: colors.white, radius: 24 },
  inner: { x: 59, y: 68, w: 180, h: 168, bg: '#e3dfee', radius: 4 },
  row: 33,
  band: { h: 38, color: '#eeeff2' },
  selected: { size: 30, color: colors.black },
  other: { size: 28, color: '#6e6e73' },
};

/**
 * A scrolling number wheel. The selected value sits on a light band; neighbours fade out.
 * With no `value` nothing is chosen yet: it rests on `start`, all gray and without the band.
 */
export function NumberPicker({
  b,
  min,
  max,
  value,
  start = min,
  onChange,
  label,
  look = 'number',
}: {
  b: Box;
  min: number;
  max: number;
  value?: number;
  /** Where the wheel rests until a number is chosen. */
  start?: number;
  onChange: (v: number) => void;
  label?: string;
  look?: 'number' | 'year';
}) {
  const s = useScale();
  const L = look === 'year' ? YEAR_CARD : NUMBER_CARD;
  const ROW = L.row;
  const ref = useRef<ScrollViewInstance>(null);
  const [live, setLive] = useState(value ?? start);
  const [dragging, setDragging] = useState(false);
  const chosen = value !== undefined || dragging;
  // iOS also reports an end of scrolling for the wheel's own first move to `start`, and again when the
  // screen is left: only a finger counts, and not one from before the choice was cleared ("I'm not sure").
  const touched = useRef(false);
  useEffect(() => {
    if (value === undefined) touched.current = false;
  }, [value]);
  const webSettle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pad = (L.inner.h - ROW) / 2;
  useEffect(() => {
    const t = setTimeout(() => ref.current?.scrollTo({ y: (live - min) * ROW * s, animated: false }), 0);
    return () => {
      clearTimeout(t);
      clearTimeout(webSettle.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const indexOf = (y: number) => Math.max(min, Math.min(max, min + Math.round(y / (ROW * s))));
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    // A browser sends the wheel back to the top when its screen is hidden: not a choice.
    if (Platform.OS === 'web' && !e.nativeEvent.layoutMeasurement.height) return;
    const v = indexOf(e.nativeEvent.contentOffset.y);
    if (v !== live) setLive(v);
    // Browsers don't say when a scroll ends. The wheel's own first move to `start` is not a choice.
    if (Platform.OS === 'web' && (v !== live || value !== undefined)) {
      clearTimeout(webSettle.current);
      if (v !== value) webSettle.current = setTimeout(() => onChange(v), 150);
    }
  };
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setDragging(false);
    if (!touched.current) return;
    const v = indexOf(e.nativeEvent.contentOffset.y);
    setLive(v);
    if (v !== value) onChange(v);
  };
  const select = (v: number) => {
    ref.current?.scrollTo({ y: (v - min) * ROW * s, animated: true });
    setLive(v);
    onChange(v);
  };
  const items = [];
  for (let v = min; v <= max; v++) {
    const dist = Math.abs(v - live);
    const selected = dist === 0 && chosen;
    const opacity = selected ? 1 : dist <= 1 ? 0.5 : dist === 2 ? 0.3 : 0.15;
    const f = selected ? L.selected : L.other;
    items.push(
      <Pressable key={v} onPress={() => select(v)} style={{ height: ROW * s, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontFamily: fonts.lato, fontSize: f.size * s, color: f.color, opacity }}>
          {v}
        </Text>
      </Pressable>,
    );
  }
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: chosen ? String(live) : 'Not chosen' }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) =>
        select(chosen ? Math.max(min, Math.min(max, live + (e.nativeEvent.actionName === 'increment' ? 1 : -1))) : live)
      }
      style={[
        boxStyle(b, s),
        {
          backgroundColor: L.card.bg,
          borderColor: L.card.border?.[0],
          borderWidth: L.card.border ? L.card.border[1] * s : 0,
          borderRadius: L.card.radius * s,
        },
      ]}
    >
      <View
        style={{
          position: 'absolute',
          left: (L.inner.x - (L.card.border?.[1] ?? 0)) * s,
          top: (L.inner.y - (L.card.border?.[1] ?? 0)) * s,
          width: L.inner.w * s,
          height: L.inner.h * s,
          backgroundColor: L.inner.bg,
          borderRadius: L.inner.radius * s,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: (pad - (L.band.h - ROW) / 2) * s,
            height: L.band.h * s,
            backgroundColor: L.band.color,
            opacity: chosen ? 1 : 0,
          }}
        />
        <ScrollView
          ref={ref}
          showsVerticalScrollIndicator={false}
          snapToInterval={ROW * s}
          decelerationRate="fast"
          onScrollBeginDrag={() => {
            touched.current = true;
            setDragging(true);
          }}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={settle}
          onScrollEndDrag={(e) => {
            if (!e.nativeEvent.velocity || Math.abs(e.nativeEvent.velocity.y) < 0.05) settle(e);
          }}
          contentContainerStyle={{ paddingVertical: pad * s }}
        >
          {items}
        </ScrollView>
      </View>
    </View>
  );
}
