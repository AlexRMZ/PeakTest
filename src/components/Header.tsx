import React from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowButton } from './ArrowButton';
import { ProgressBar } from './ProgressBar';
import { DESIGN_HEIGHT } from '../theme';
import { useScale } from '../scale';

/** Top of the Progress Bar in the Figma Header, in design points. */
const BAR_TOP = 64.1;

/**
 * How far (in design points) to push the header down so it starts below the top safe area, clear
 * of the camera (Dynamic Island or notch). The design already leaves that room on most iPhones,
 * so this is 0 there; phones with a taller safe area get the small difference.
 */
function useHeaderOffset() {
  const s = useScale();
  const { top } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // The 414 x 896 canvas is centered vertically, so part of the inset may already be margin.
  const canvasTop = Math.max(0, (height - DESIGN_HEIGHT * s) / 2);
  return Math.max(0, (top - canvasTop) / s - BAR_TOP);
}

/** Figma "Header" (414 x 110): Back Button at (30,67) and Progress Bar at (106,64.1).
 * The white ring of the button and the end of the bar are both 28.5 from the screen edges. */
export function Header({
  step,
  showBar = true,
  showBack = true,
  onBack,
}: {
  step: number;
  showBar?: boolean;
  showBack?: boolean;
  onBack?: () => void;
}) {
  const dy = useHeaderOffset();
  return (
    <>
      {showBack && <ArrowButton direction="back" x={30} y={67 + dy} onPress={onBack} />}
      {showBar && <ProgressBar step={step} y={BAR_TOP + dy} />}
    </>
  );
}
