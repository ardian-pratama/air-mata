import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TOTAL_SECONDS } from '../config/timeline';
import { pulseWeighted, rmsAt } from '../data/audio';
import { FONT_STACKS, SAFE_AREA, TOKENS } from '../design/tokens';
import { clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, HomeIndicator, StatusBar } from '../components/ios';
import { WaterDroplets } from '../components/fx';

/** S11 — Memo Suara (12.07–13.19 dtk | frame 724–791) */
export const S11_MemoSuara: React.FC = () => {
  const { sceneFrame, dur, globalTime } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const trackX = clampInterpolate(p, [0, 1], [86, -86]);

  const mm = String(Math.floor(globalTime / 60)).padStart(2, '0');
  const ss = String(Math.floor(globalTime % 60)).padStart(2, '0');
  const cs = String(Math.floor((globalTime % 1) * 100)).padStart(2, '0');

  const bars: Array<{ barH: number; isPast: boolean; dist: number }> = [];
  const barCount = 95;
  const spanSec = 6.2;
  for (let i = 0; i < barCount; i++) {
    const offset = ((i - Math.floor(barCount / 2)) / barCount) * spanSec;
    const sampleT = globalTime + offset;
    const amp = rmsAt(Math.max(0, Math.min(TOTAL_SECONDS, sampleT)));
    const isPast = offset <= 0;
    const barH = Math.max(14, Math.round(amp * 276));
    bars.push({ barH, isPast, dist: Math.abs(offset) });
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#05080F', overflow: 'hidden' }}>
      <CameraRig mode="still" still={true} x={trackX} scale={1.06 + beat * 0.015}>
        <AbsoluteFill
          style={{
            background: 'radial-gradient(ellipse 80% 55% at 50% 58%, rgba(47,93,138,0.28) 0%, #070C16 58%, #04070D 100%)',
          }}
        />
        <WaterDroplets count={16} seedPrefix="s11-bg" sliding={false} tint="rgba(169,199,224,0.12)" />

        <div
          style={{
            position: 'absolute',
            top: 210,
            left: SAFE_AREA.left,
            right: SAFE_AREA.right,
            height: 220,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LyricLine variant="voiceMemo" />
        </div>

        <div
          style={{
            position: 'absolute',
            top: 460,
            left: -120,
            right: -120,
            height: 320,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 11,
          }}
        >
          {bars.map((b, i) => (
            <div
              key={i}
              style={{
                width: 7,
                height: b.barH,
                borderRadius: 99,
                backgroundColor: b.isPast ? '#FF453A' : 'rgba(244,247,250,0.42)',
                opacity: clampInterpolate(b.dist, [0, 3.2], [1, 0.25]),
                boxShadow: b.dist < 0.14 ? '0 0 18px rgba(255,69,58,0.75)' : 'none',
              }}
            />
          ))}
        </div>
      </CameraRig>

      <div
        style={{
          position: 'absolute',
          top: 438,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 4,
          height: 364,
          backgroundColor: '#FF453A',
          boxShadow: '0 0 22px rgba(255,69,58,0.9)',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -10,
            left: -10,
            width: 24,
            height: 24,
            borderRadius: '50%',
            backgroundColor: '#FF453A',
          }}
        />
      </div>

      <StatusBar light={true} showTime={true} />
      <DynamicIsland />

      <div
        style={{
          position: 'absolute',
          top: 84,
          left: 64,
          right: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: FONT_STACKS.ios,
        }}
      >
        <svg width="30" height="36" viewBox="0 0 24 30" fill="none">
          <path d="M16 5L6 15L16 25" stroke={TOKENS.iosBlue} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <span style={{ fontSize: 24, fontWeight: 500, color: 'rgba(169,199,224,0.82)' }}>21 Des · 22:14</span>
          <span
            style={{
              fontSize: 48,
              fontWeight: 600,
              color: TOKENS.paper,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '-0.02em',
            }}
          >
            {`${mm}:${ss}.${cs}`}
          </span>
        </div>
        <svg width="38" height="38" viewBox="0 0 24 24" fill={TOKENS.iosBlue}>
          <circle cx="5.5" cy="12" r="2.2" />
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="18.5" cy="12" r="2.2" />
        </svg>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 228,
          borderTopLeftRadius: 44,
          borderTopRightRadius: 44,
          backgroundColor: 'rgba(18,24,36,0.92)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          borderTop: '1px solid rgba(244,247,250,0.14)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        <div style={{ width: 92, height: 8, borderRadius: 99, backgroundColor: 'rgba(244,247,250,0.28)', position: 'absolute', top: 18 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 96, marginTop: 8 }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" opacity="0.82">
            <path d="M11 5L6 9H3V15H6L11 19V5Z" stroke={TOKENS.paper} strokeWidth="2" strokeLinejoin="round" />
            <path d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5" stroke={TOKENS.paper} strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: '50%',
              border: '6px solid rgba(244,247,250,0.88)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 12,
                backgroundColor: '#FF453A',
                transform: `scale(${(1 + beat * 0.1).toFixed(3)})`,
                boxShadow: '0 0 32px rgba(255,69,58,0.6)',
              }}
            />
          </div>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" opacity="0.82">
            <path d="M4 6H20M4 12H15M4 18H11" stroke={TOKENS.paper} strokeWidth="2.3" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <HomeIndicator light={true} />
    </AbsoluteFill>
  );
};
