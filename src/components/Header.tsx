import React from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowButton } from './ArrowButton';
import { ProgressBar } from './ProgressBar';
import { DESIGN_HEIGHT } from '../theme';
import { useScale } from '../scale';

/** Top of the Progress Bar in the Figma Header, in design points. */
const BAR_TOP = 34.1;
/**
 * The top safe-area inset runs to the bottom of the status bar row (59pt on Dynamic Island
 * iPhones, 47pt on notch iPhones). The camera cutout itself ends about 11pt higher. Clearing the
 * cutout, not the whole inset, keeps the bar off the camera without pushing it into the screen
 * titles, which start at about y 111 in the design.
 */
const CUTOUT_CLEARANCE = 7;

/**
 * How far (in design points) to push the header down so the camera cutout (Dynamic Island or
 * notch) never covers it. The screen art is still drawn edge to edge. On devices with no cutout
 * this is 0.
 */
function useHeaderOffset() {
  const s = useScale();
  const { top } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // The 414 x 896 canvas is centered vertically, so part of the inset may already be margin.
  const canvasTop = Math.max(0, (height - DESIGN_HEIGHT * s) / 2);
  const needed = top - CUTOUT_CLEARANCE - canvasTop - BAR_TOP * s;
  return needed > 0 ? needed / s : 0;
}

/** Figma "Header" (414 x 80): Back Button at (30,37) and Progress Bar at (106,34.1).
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
      {showBack && <ArrowButton direction="back" x={30} y={37 + dy} onPress={onBack} />}
      {showBar && <ProgressBar step={step} y={BAR_TOP + dy} />}
    </>
  );
}
