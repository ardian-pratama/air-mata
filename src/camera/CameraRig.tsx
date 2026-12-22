import React from 'react';
import { AbsoluteFill, Easing, random } from 'remotion';
import { EASE_EXPO_OUT, EASE_WHIP, clampInterpolate } from '../design/motion';
import { pulse, pulseWeighted } from '../data/audio';
import { useSceneInfo } from '../context/SceneStartContext';

export type CameraMode =
  | 'push'
  | 'pull'
  | 'crashZoom'
  | 'whip'
  | 'orbit'
  | 'dutch'
  | 'handheld'
  | 'rackFocus'
  | 'tilt'
  | 'macro'
  | 'still';

export interface CameraRigProps {
  mode?: CameraMode;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  rotateX?: number;
  rotateY?: number;
  shake?: number;
  still?: boolean;
  audioReact?: boolean;
  pulseScale?: number;
  pulseShake?: number;
  originX?: string;
  originY?: string;
  children: React.ReactNode;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  mode = 'push',
  x = 0,
  y = 0,
  scale = 1,
  rotate = 0,
  rotateX = 0,
  rotateY = 0,
  shake = 0,
  still = false,
  audioReact = true,
  pulseScale = 0.016,
  pulseShake = 1.6,
  originX = '50%',
  originY = '50%',
  children,
}) => {
  const { sceneFrame, dur, globalFrame, globalTime } = useSceneInfo();
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  let tx = x;
  let ty = y;
  let sc = scale;
  let rz = rotate;
  let rx = rotateX;
  let ry = rotateY;
  let blurPx = 0;

  if (!still) {
    if (mode === 'push') {
      sc *= clampInterpolate(p, [0, 1], [1.0, 1.045]);
    } else if (mode === 'pull') {
      sc *= clampInterpolate(p, [0, 1], [1.14, 1.0], EASE_EXPO_OUT);
    } else if (mode === 'crashZoom') {
      sc *= clampInterpolate(p, [0, 0.72, 1], [1.0, 1.06, 1.24], Easing.bezier(0.65, 0, 0.9, 0.35));
    } else if (mode === 'whip') {
      tx += clampInterpolate(p, [0, 1], [28, -28], EASE_WHIP);
      sc *= clampInterpolate(p, [0, 1], [1.02, 1.05]);
    } else if (mode === 'orbit') {
      ry += clampInterpolate(p, [0, 1], [-12, 10]);
      sc *= clampInterpolate(p, [0, 1], [1.05, 1.08]);
    } else if (mode === 'dutch') {
      rz += clampInterpolate(p, [0, 1], [-8, 5]);
      sc *= 1.1;
    } else if (mode === 'handheld') {
      tx += Math.sin(globalFrame * 0.14) * 7 + (random(`hh-x-${globalFrame}`) - 0.5) * 3;
      ty += Math.cos(globalFrame * 0.11) * 5 + (random(`hh-y-${globalFrame}`) - 0.5) * 3;
      rz += Math.sin(globalFrame * 0.08) * 0.65;
      sc *= clampInterpolate(p, [0, 1], [1.02, 1.06]);
    } else if (mode === 'rackFocus') {
      blurPx = clampInterpolate(p, [0, 0.24], [10, 0], EASE_EXPO_OUT);
      sc *= clampInterpolate(p, [0, 0.25, 1], [1.0, 1.03, 1.12], Easing.inOut(Easing.ease));
    } else if (mode === 'tilt') {
      rx += clampInterpolate(p, [0, 0.4], [14, 0], EASE_EXPO_OUT);
      sc *= clampInterpolate(p, [0, 1], [1.02, 1.06]);
    } else if (mode === 'macro') {
      sc *= clampInterpolate(p, [0, 1], [1.06, 1.16]);
      tx += Math.sin(globalFrame * 0.04) * 14;
      ty += Math.cos(globalFrame * 0.03) * 10;
    }
  }

  // Reaksi audio terpadu: pulse(t) -> skala & shake deterministik (nonaktif di S15 Hening)
  const pRaw = audioReact ? pulse(globalTime) : 0;
  const pWt = audioReact ? pulseWeighted(globalTime) : 0;
  sc *= 1 + pWt * pulseScale;
  const effectiveShake = shake + pRaw * pulseShake;

  if (effectiveShake > 0.05) {
    tx += (random(`sh-x-${globalFrame}`) - 0.5) * 2 * effectiveShake;
    ty += (random(`sh-y-${globalFrame}`) - 0.5) * 2 * effectiveShake;
    rz += (random(`sh-r-${globalFrame}`) - 0.5) * 0.14 * effectiveShake;
  }

  return (
    <AbsoluteFill
      style={{
        perspective: 1800,
        perspectiveOrigin: `${originX} ${originY}`,
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          transformOrigin: `${originX} ${originY}`,
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(4)}) rotate(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`,
          filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
