import React from 'react';
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { H, W } from '../../config/timeline';
import { pulseWeighted, rmsAt } from '../../data/audio';
import { clampInterpolate } from '../../design/motion';

export interface FilmGrainAndVignetteProps {
  globalFrameOverride?: number;
}

export const FilmGrainAndVignette: React.FC<FilmGrainAndVignetteProps> = ({
  globalFrameOverride,
}) => {
  const currentFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = globalFrameOverride ?? currentFrame;
  const globalTime = globalFrame / fps;

  const energy = rmsAt(globalTime);
  const beat = pulseWeighted(globalTime);
  const tailFade = clampInterpolate(globalTime, [19.6, 20.43], [1, 0]);

  const grainOpacity = (0.05 + energy * 0.08 + beat * 0.02) * tailFade;
  const glowOpacity = (energy * 0.16 + beat * 0.07) * tailFade;
  const vigOuterAlpha = 0.5 - energy * 0.1;
  const grainTick = Math.floor(globalFrame / 2);
  const gx = (random(`gr-x-${grainTick}`) - 0.5) * 24;
  const gy = (random(`gr-y-${grainTick}`) - 0.5) * 24;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 90, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: glowOpacity,
          mixBlendMode: 'screen',
          background:
            'radial-gradient(ellipse 72% 62% at 50% 48%, rgba(169,199,224,0.48) 0%, rgba(10,132,255,0.2) 48%, rgba(255,180,92,0.16) 76%, rgba(5,8,15,0) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 82% 78% at 50% 50%, rgba(5,8,15,0) 56%, rgba(5,8,15,${vigOuterAlpha.toFixed(3)}) 100%)`,
        }}
      />
      <svg
        width={W}
        height={H}
        style={{
          position: 'absolute',
          inset: 0,
          opacity: grainOpacity,
          mixBlendMode: 'overlay',
          transform: `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0) scale(1.06)`,
          transformOrigin: '50% 50%',
        }}
      >
        <filter id="airmata-grain-filter">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#airmata-grain-filter)" />
      </svg>
    </AbsoluteFill>
  );
};
