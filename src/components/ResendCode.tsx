import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';
import type { Box } from '../types';
import { boxStyle, minHitSlop, useScale } from '../scale';
import { fonts } from '../theme';
import { Tap } from './Tap';

const COOLDOWN_S = 30;
const LINK = '#523a71';

/**
 * "RESEND CODE" on the email verification screens, as in Figma: dims to 60%
 * while pressed, then shows "New code sent" and stays disabled (40%) for 30 s.
 * Sending also clears the old code from the field.
 * The app has no email service yet: `onSend` is where the real request goes.
 */
export function ResendCode({ b, onSend }: { b: Box; onSend: () => void }) {
  const s = useScale();
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const label = wait > 0 ? 'New code sent' : 'RESEND CODE';
  const wide: Box = [b[0] - 40, b[1], b[2] + 80, b[3]];

  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityLiveRegion="polite"
      disabled={wait > 0}
      shrink={false}
      onPress={() => {
        onSend();
        setWait(COOLDOWN_S);
      }}
      hitSlop={minHitSlop(wide, s)}
      style={({ pressed }) => [boxStyle(wide, s), { alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }]}
    >
      <Text allowFontScaling={false} style={{ fontFamily: fonts.bold, fontSize: 16 * s, color: LINK, textAlign: 'center' }}>
        {label}
      </Text>
    </Tap>
  );
}
