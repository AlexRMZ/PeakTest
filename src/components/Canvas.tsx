import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Platform, TextInput, useWindowDimensions, View } from 'react-native';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../theme';
import { ScaleProvider } from '../scale';

/**
 * Slides the screen up just enough that the keyboard never covers the field being typed in.
 * iOS can announce the keyboard before or after the field reports focus, and moving between fields
 * may not announce it again, so the position is worked out on both events.
 */
function useKeyboardLift(gap: number, top: number) {
  const [lift] = useState(() => new Animated.Value(0));
  const canvas = useRef<React.ComponentRef<typeof View>>(null);
  const keyboardTop = useRef<number | null>(null);

  const slide = useCallback(
    (to: number, duration?: number) => {
      Animated.timing(lift, { toValue: -to, duration: duration || 220, useNativeDriver: true }).start();
    },
    [lift],
  );

  const reveal = useCallback(
    (duration?: number) => {
      const field = TextInput.State.currentlyFocusedInput();
      if (Platform.OS === 'web' || keyboardTop.current === null || !field || !canvas.current) return;
      // Measured inside the canvas, so a slide that is still running does not change the answer.
      field.measureLayout(canvas.current, (_x, y, _w, h) => {
        if (keyboardTop.current !== null) slide(Math.max(0, top + y + h + gap - keyboardTop.current), duration);
      });
    },
    [slide, gap, top],
  );

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) => {
      keyboardTop.current = e.endCoordinates.screenY;
      reveal(e.duration);
    });
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', (e) => {
      keyboardTop.current = null;
      slide(0, e?.duration);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [reveal, slide]);

  return { lift, canvas, onFocus: () => reveal() };
}

/**
 * The 414 x 896 Figma frame, scaled uniformly and centered.
 * Modern iPhones are within a percent or two of the design's shape. On those the frame covers the
 * whole screen, trimming a fraction of a point off two edges, so no strip of background shows.
 * Phones of a clearly different shape (older iPhones, tablets, desktop browsers) fit the whole frame.
 */
export function Canvas({ background = '#ffffff', children }: { background?: string; children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const fit = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
  const cover = Math.max(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
  const s = cover / fit <= 1.03 ? cover : fit;
  const { lift, canvas, onFocus } = useKeyboardLift(24 * s, (height - DESIGN_HEIGHT * s) / 2);
  return (
    <View style={{ flex: 1, backgroundColor: background, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        ref={canvas}
        onFocus={onFocus}
        style={{ width: DESIGN_WIDTH * s, height: DESIGN_HEIGHT * s, overflow: 'hidden', transform: [{ translateY: lift }] }}
      >
        <ScaleProvider scale={s}>{children}</ScaleProvider>
      </Animated.View>
    </View>
  );
}
