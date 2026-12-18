import React from 'react';
import { ArrowButton } from './ArrowButton';
import { ProgressBar } from './ProgressBar';

/** Figma "Header" (414 x 80): Back Button at (36,37) and Progress Bar at (112,34.1). */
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
  return (
    <>
      {showBack && <ArrowButton direction="back" x={36} y={37} onPress={onBack} />}
      {showBar && <ProgressBar step={step} />}
    </>
  );
}
