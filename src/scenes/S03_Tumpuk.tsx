import React, { useMemo } from 'react';
import { AbsoluteFill, random } from 'remotion';
import { H, W } from '../config/timeline';
import { pulseWeighted } from '../data/audio';
import { SAFE_AREA, TOKENS } from '../design/tokens';
import { clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';

/** S03 — Tumpuk (3.19–4.30 dtk | frame 191–258) */
export const S03_Tumpuk: React.FC = () => {
  const { sceneFrame, dur, globalTime } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const midShift = clampInterpolate(p, [0, 1], [-48, 48]);
  const bgScale = clampInterpolate(p, [0, 1], [1.0, 1.12]);

  const streaks = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        x: random(`s03-rx-${i}`) * W,
        y: random(`s03-ry-${i}`) * H,
        len: 80 + random(`s03-rl-${i}`) * 180,
        spd: 680 + random(`s03-rs-${i}`) * 540,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.navy, overflow: 'hidden' }}>
      <CameraRig mode="push" shake={beat * 4.5}>
        <AbsoluteFill
          style={{
            transform: `scale(${bgScale.toFixed(4)})`,
            background: `radial-gradient(ellipse 80% 70% at 50% 48%, rgba(47,93,138,0.68) 0%, ${TOKENS.navy} 58%, ${TOKENS.ink} 100%)`,
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate3d(${midShift.toFixed(1)}px, 0, 0)`,
            pointerEvents: 'none',
          }}
        >
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ opacity: 0.16 }}>
            <circle cx={W / 2} cy={H / 2} r="280" fill="none" stroke={TOKENS.mist} strokeWidth="2" />
            <circle cx={W / 2} cy={H / 2} r="440" fill="none" stroke={TOKENS.mist} strokeWidth="1.5" strokeDasharray="16 22" />
            <circle cx={W / 2} cy={H / 2} r="680" fill="none" stroke={TOKENS.amber} strokeWidth="1.5" opacity="0.55" />
            <line x1={SAFE_AREA.left} y1="0" x2={SAFE_AREA.left} y2={H} stroke={TOKENS.mist} strokeWidth="1" opacity="0.4" />
            <line x1={W - SAFE_AREA.right} y1="0" x2={W - SAFE_AREA.right} y2={H} stroke={TOKENS.mist} strokeWidth="1" opacity="0.4" />
          </svg>
        </div>

        <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
          {streaks.map((st, i) => {
            const y = ((st.y + globalTime * st.spd) % (H + st.len)) - st.len;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: st.x,
                  top: y,
                  width: 2.5,
                  height: st.len,
                  borderRadius: 99,
                  background: `linear-gradient(180deg, rgba(169,199,224,0), rgba(169,199,224,${(0.26 + beat * 0.2).toFixed(2)}))`,
                }}
              />
            );
          })}
        </AbsoluteFill>

        <AbsoluteFill
          style={{
            paddingTop: SAFE_AREA.top,
            paddingBottom: SAFE_AREA.bottom,
            paddingLeft: SAFE_AREA.left,
            paddingRight: SAFE_AREA.right,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <LyricLine variant="stacked" align="center" />
        </AbsoluteFill>
      </CameraRig>
    </AbsoluteFill>
  );
};
