import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { H, W } from '../config/timeline';
import { pulseWeighted } from '../data/audio';
import { SAFE_AREA, TOKENS } from '../design/tokens';
import { clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';

/** S12 — Klimaks (13.19–14.30 dtk | frame 791–858) — Tipografi penuh tanpa UI iOS */
export const S12_Klimaks: React.FC = () => {
  const { sceneFrame, dur, globalTime } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const eighthPulse = Math.pow(Math.max(0, Math.sin((globalTime / 0.278) * Math.PI)), 6);
  const shakeAmt = beat * 12 + eighthPulse * 14;
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const crashScale = clampInterpolate(
    p,
    [0, 0.2, 0.72, 1],
    [1.14, 1.0, 1.08, 1.24],
    Easing.bezier(0.25, 0.8, 0.4, 1)
  );

  const strobeOp = beat * 0.24 + eighthPulse * 0.1;

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.ink, overflow: 'hidden' }}>
      <CameraRig mode="still" still={true} scale={crashScale} shake={shakeAmt} pulseScale={0.026} pulseShake={4.0}>
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 50%, rgba(10,132,255,${(0.24 + beat * 0.26).toFixed(3)}) 0%, rgba(13,27,46,0.92) 48%, #020408 100%)`,
          }}
        />
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 50%, rgba(255,180,92,${strobeOp.toFixed(3)}) 0%, rgba(5,8,15,0) 68%)`,
            pointerEvents: 'none',
          }}
        />
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: 'absolute', inset: 0, opacity: 0.14 + beat * 0.22, pointerEvents: 'none' }}
        >
          {Array.from({ length: 24 }).map((_, i) => {
            const ang = (i / 24) * Math.PI * 2;
            const r1 = 220 + beat * 40;
            const r2 = 980;
            return (
              <line
                key={i}
                x1={W / 2 + Math.cos(ang) * r1}
                y1={H / 2 + Math.sin(ang) * r1}
                x2={W / 2 + Math.cos(ang) * r2}
                y2={H / 2 + Math.sin(ang) * r2}
                stroke={i % 3 === 0 ? TOKENS.amber : TOKENS.mist}
                strokeWidth={i % 2 === 0 ? 3 : 1.5}
              />
            );
          })}
        </svg>

        <AbsoluteFill
          style={{
            paddingTop: SAFE_AREA.top,
            paddingBottom: SAFE_AREA.bottom,
            paddingLeft: SAFE_AREA.left,
            paddingRight: SAFE_AREA.right,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LyricLine variant="climax" />
        </AbsoluteFill>
      </CameraRig>
    </AbsoluteFill>
  );
};
