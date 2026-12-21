import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  View,
  type PressableProps,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';

/**
 * Tap feedback shared by every button in the app, so a tap always shows that it
 * landed and which button it landed on. Values match the Figma version
 * "Button tap feedback states" on the Components page.
 */
export const TAP = {
  /** Size while a finger is down. */
  pressedScale: 0.97,
  pressInMs: 80,
  pressOutMs: 120,
  /** About 15% darker while pressed. */
  pressedShade: 'rgba(0, 0, 0, 0.15)',
  /** Ignore a repeat tap on the same button within this time. */
  repeatLockMs: 300,
  loadingOpacity: 0.6,
  disabledOpacity: 0.4,
  /** Minimum tap target, in design points. */
  minTarget: 44,
};

export type HapticKind = 'impact' | 'selection' | 'none';

/** Light impact for buttons, a selection tick for answers and toggles. Web has no haptics. */
export function haptic(kind: HapticKind = 'impact') {
  if (Platform.OS === 'web' || kind === 'none') return;
  const p = kind === 'selection' ? Haptics.selectionAsync() : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  p.catch(() => {});
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TapProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle> | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);
  children?: React.ReactNode | ((state: PressableStateCallbackType) => React.ReactNode);
  /**
   * The button moves to another screen: it keeps its pressed look through the
   * transition and ignores more taps until this screen is shown again.
   */
  navigates?: boolean;
  /** Something is being saved or sent: faded and ignoring taps (the caller draws the spinner). */
  loading?: boolean;
  /**
   * Darken 15% while pressed. For tap areas drawn as part of an image and
   * buttons without their own pressed color. Number = corner radius.
   */
  shade?: number | boolean;
  /** Shrink to 97% while pressed (default on). */
  shrink?: boolean;
  haptic?: HapticKind;
};

export function Tap({
  navigates,
  loading,
  shade,
  shrink = true,
  haptic: hapticKind = 'impact',
  disabled,
  onPress,
  onPressIn,
  onPressOut,
  style,
  children,
  ...rest
}: TapProps) {
  const [down, setDown] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [scale] = useState(() => new Animated.Value(1));
  const lastPress = useRef(0);

  // Coming back to this screen makes its buttons tappable again.
  useFocusEffect(useCallback(() => setLeaving(false), []));

  const pressed = down || leaving;
  useEffect(() => {
    if (!shrink) return;
    Animated.timing(scale, {
      toValue: pressed ? TAP.pressedScale : 1,
      duration: pressed ? TAP.pressInMs : TAP.pressOutMs,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [pressed, shrink, scale]);

  const blocked = !!disabled || !!loading || leaving;
  const state = { pressed, hovered: false } as PressableStateCallbackType;

  return (
    <AnimatedPressable
      {...rest}
      disabled={blocked}
      accessibilityState={{ ...rest.accessibilityState, disabled: !!disabled, busy: !!loading || leaving }}
      // react-native-web only reads the aria props.
      aria-checked={rest.accessibilityState?.checked ?? rest.accessibilityState?.selected}
      onPressIn={(e) => {
        setDown(true);
        haptic(hapticKind);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setDown(false);
        onPressOut?.(e);
      }}
      onPress={(e) => {
        const now = Date.now();
        if (now - lastPress.current < TAP.repeatLockMs) return;
        lastPress.current = now;
        if (navigates) setLeaving(true);
        onPress?.(e);
      }}
      style={[
        typeof style === 'function' ? style(state) : style,
        shrink ? { transform: [{ scale }] } : null,
        disabled ? { opacity: TAP.disabledOpacity } : loading ? { opacity: TAP.loadingOpacity } : null,
      ]}
    >
      {typeof children === 'function' ? children(state) : children}
      {shade && pressed && !disabled ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            borderRadius: typeof shade === 'number' ? shade : 12,
            backgroundColor: TAP.pressedShade,
          }}
        />
      ) : null}
    </AnimatedPressable>
  );
}

/** Figma loading spinner: 20 pt, 2.5 pt stroke, one turn every 0.8 s, track at 35%. */
export function Spinner({ size, color = '#ffffff' }: { size: number; color?: string }) {
  const [turn] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(turn, { toValue: 1, duration: 800, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }),
    );
    loop.start();
    return () => loop.stop();
  }, [turn]);
  const stroke = (2.5 / 20) * size;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View accessibilityLabel="Loading" style={{ width: size, height: size, transform: [{ rotate }] }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeOpacity={0.35} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c * 0.28} ${c}`}
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}
