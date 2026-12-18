import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../theme';
import { ScaleProvider } from '../scale';

/**
 * The 414 x 896 Figma frame, scaled uniformly to fit the window and centered.
 * Modern iPhones share the design's aspect ratio, so the frame fills the screen.
 */
export function Canvas({ background = '#ffffff', children }: { background?: string; children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const s = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
  return (
    <View style={{ flex: 1, backgroundColor: background, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: DESIGN_WIDTH * s, height: DESIGN_HEIGHT * s, overflow: 'hidden' }}>
        <ScaleProvider scale={s}>{children}</ScaleProvider>
      </View>
    </View>
  );
}
