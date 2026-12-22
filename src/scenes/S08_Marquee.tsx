import React, { useMemo } from 'react';
import { AbsoluteFill, random } from 'remotion';
import { pulseWeighted } from '../data/audio';
import { TOKENS } from '../design/tokens';
import { clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';

/** S08 — Marquee (8.74–9.86 dtk | frame 524–592) */
export const S08_Marquee: React.FC = () => {
  const { sceneFrame, dur, globalTime } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const dutchRot = clampInterpolate(p, [0, 1], [-10, 6]);
  const camScale = 1.06 + beat * 0.04;

  const speedLines = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        y: random(`s08-sl-y-${i}`) * 1400,
        w: 280 + random(`s08-sl-w-${i}`) * 640,
        spd: 1700 + random(`s08-sl-s-${i}`) * 1200,
        dir: i % 2 === 0 ? -1 : 1,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.ink, overflow: 'hidden' }}>
      <CameraRig mode="still" still={true} rotate={dutchRot} scale={camScale} shake={beat * 2.5}>
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 90% 70% at 50% 50%, rgba(47,93,138,0.48) 0%, ${TOKENS.navy} 54%, ${TOKENS.ink} 100%)`,
          }}
        />

        <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
          {speedLines.map((sl, i) => {
            const x = (((globalTime * sl.spd * sl.dir) % 3200) + 3200) % 3200 - 600;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: x,
                  top: sl.y - 160,
                  width: sl.w,
                  height: 2,
                  background: `linear-gradient(90deg, rgba(169,199,224,0), rgba(169,199,224,${(0.16 + beat * 0.14).toFixed(3)}), rgba(169,199,224,0))`,
                }}
              />
            );
          })}
        </AbsoluteFill>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 2880,
            height: 1520,
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '72px 0',
            boxSizing: 'border-box',
          }}
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((rowIdx) => {
            const isFilled = rowIdx % 2 === 0;
            const isHero = rowIdx === 4;
            const speedDir: -1 | 1 = rowIdx % 2 === 0 ? -1 : 1;

            return (
              <div
                key={rowIdx}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: isHero ? 152 : 114,
                  display: 'flex',
                  alignItems: 'center',
                  overflow: 'hidden',
                  borderTop: isHero ? `2px solid rgba(255,180,92,${(0.32 + beat * 0.42).toFixed(3)})` : 'none',
                  borderBottom: isHero ? `2px solid rgba(255,180,92,${(0.32 + beat * 0.42).toFixed(3)})` : 'none',
                  backgroundColor: isHero ? `rgba(13,27,46,${(0.62 + beat * 0.18).toFixed(3)})` : 'transparent',
                }}
              >
                <LyricLine variant="marquee" filled={isFilled} rowIndex={rowIdx} speedDir={speedDir} />
              </div>
            );
          })}
        </div>
      </CameraRig>
    </AbsoluteFill>
  );
};
