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

/** Extra touch area so every tap target is at least 44 x 44 design points. */
export function minHitSlop(b: Box | number[], s: number) {
  const dx = Math.max(0, (44 - b[2]) / 2) * s;
  const dy = Math.max(0, (44 - b[3]) / 2) * s;
  return { left: dx, right: dx, top: dy, bottom: dy };
}

/**
 * Backgrounds and curves in the Figma art often stop a point or two short of the frame edge, which
 * shows as a thin light line on the phone. A large picture that ends within 4 points of an edge is
 * stretched to run 1 point past it (the canvas clips the extra), so nothing shows through.
 */
export function toEdges(b: Box | number[]): Box {
  let [x, y, w, h] = b;
  if (w < 300 && h < 300) return [x, y, w, h];
  const NEAR = 4;
  if (x > -1 && x <= NEAR) {
    w += x + 1;
    x = -1;
  }
  if (y > -1 && y <= NEAR) {
    h += y + 1;
    y = -1;
  }
  if (x + w < 415 && x + w >= 414 - NEAR) w = 415 - x;
  if (y + h < 897 && y + h >= 896 - NEAR) h = 897 - y;
  return [x, y, w, h];
}
