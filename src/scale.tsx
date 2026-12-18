import React, { createContext, useContext } from 'react';

/**
 * Every screen is drawn on the 414 x 896 Figma canvas and scaled to the device.
 * `s` is design points -> device points.
 */
const ScaleContext = createContext(1);

export function ScaleProvider({ scale, children }: { scale: number; children: React.ReactNode }) {
  return <ScaleContext.Provider value={scale}>{children}</ScaleContext.Provider>;
}

export function useScale() {
  return useContext(ScaleContext);
}

export type Box = [number, number, number, number];

/** Absolute style for a Figma bounding box [x, y, w, h]. */
export type AbsBox = { position: 'absolute'; left: number; top: number; width: number; height: number };

export function boxStyle(b: Box | number[], s: number): AbsBox {
  return {
    position: 'absolute',
    left: b[0] * s,
    top: b[1] * s,
    width: b[2] * s,
    height: b[3] * s,
  };
}
