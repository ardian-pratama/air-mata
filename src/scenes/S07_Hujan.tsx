import React, { useMemo } from 'react';
import { AbsoluteFill, random } from 'remotion';
import { H, W } from '../config/timeline';
import { pulseWeighted } from '../data/audio';
import { FONT_STACKS, SAFE_AREA, TOKENS } from '../design/tokens';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, HomeIndicator, StatusBar } from '../components/ios';

/** S07 — Hujan (7.64–8.74 dtk | frame 458–524) */
export const S07_Hujan: React.FC = () => {
  const { globalTime } = useSceneInfo();
  const beat = pulseWeighted(globalTime);

  const rainStreaks = useMemo(
    () =>
      Array.from({ length: 64 }).map((_, i) => ({
        x: random(`s07-rx-${i}`) * (W + 240) - 120,
        y: random(`s07-ry-${i}`) * H,
        len: 70 + random(`s07-rl-${i}`) * 180,
        w: i % 5 === 0 ? 3 : 1.8,
        spd: 920 + random(`s07-rs-${i}`) * 960,
        op: 0.16 + random(`s07-ro-${i}`) * 0.36,
      })),
    []
  );

  const hourlyForecast = [
    { h: '22', t: '21°' },
    { h: '23', t: '20°' },
    { h: '00', t: '20°' },
    { h: '01', t: '19°' },
    { h: '02', t: '19°' },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#050912', overflow: 'hidden' }}>
      <CameraRig mode="pull" shake={beat * 2.8}>
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, #0D1F38 0%, #091526 48%, #040811 100%)',
          }}
        />

        <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
          {rainStreaks.map((st, i) => {
            const dy = ((st.y + globalTime * st.spd) % (H + st.len)) - st.len;
            const dx = st.x - dy * 0.14;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: dx,
                  top: dy,
                  width: st.w,
                  height: st.len,
                  borderRadius: 99,
                  transform: 'rotate(12deg)',
                  background: `linear-gradient(180deg, rgba(169,199,224,0) 0%, rgba(169,199,224,${st.op.toFixed(2)}) 100%)`,
                }}
              />
            );
          })}
        </AbsoluteFill>

        <StatusBar light={true} showTime={true} />
        <DynamicIsland />

        <div
          style={{
            position: 'absolute',
            top: 96,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            fontFamily: FONT_STACKS.ios,
          }}
        >
          <div
            style={{
              fontSize: 112,
              fontWeight: 200,
              letterSpacing: '-0.04em',
              lineHeight: 0.96,
              color: TOKENS.paper,
              fontVariantNumeric: 'tabular-nums',
              textShadow: '0 8px 34px rgba(10,132,255,0.34)',
            }}
          >
            21°
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              fontSize: 28,
              fontWeight: 500,
              color: 'rgba(169,199,224,0.88)',
            }}
          >
            <span>19° / 24°</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <svg width="18" height="22" viewBox="0 0 20 24" fill="none">
                <path
                  d="M10 2C10 2 3 10.5 3 15.2C3 19 6.1 22 10 22C13.9 22 17 19 17 15.2C17 10.5 10 2 10 2Z"
                  fill={TOKENS.iosBlue}
                />
              </svg>
              90%
            </span>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 260,
            left: SAFE_AREA.left,
            right: SAFE_AREA.right,
            height: 490,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LyricLine variant="rain" />
          <div
            style={{
              marginTop: 22,
              width: '78%',
              height: 4,
              borderRadius: 99,
              background:
                'linear-gradient(90deg, rgba(169,199,224,0) 0%, rgba(169,199,224,0.52) 50%, rgba(169,199,224,0) 100%)',
              boxShadow: '0 0 26px rgba(10,132,255,0.4)',
            }}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 240,
            right: 240,
            bottom: 58,
            borderRadius: 32,
            padding: '20px 56px',
            background: 'linear-gradient(155deg, rgba(18,40,68,0.68) 0%, rgba(8,18,34,0.78) 100%)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
            border: '1px solid rgba(244,247,250,0.18)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONT_STACKS.ios,
          }}
        >
          {hourlyForecast.map((item, idx) => (
            <div
              key={item.h}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                opacity: idx === 0 ? 1 : 0.78,
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 600, color: idx === 0 ? TOKENS.paper : TOKENS.mist }}>
                {item.h}
              </span>
              <svg width="40" height="34" viewBox="0 0 48 40" fill="none">
                <path
                  d="M12 24H36C39.8 24 43 20.9 43 17C43 13.4 40.2 10.4 36.6 10.1C35.3 5.4 31 2 25.8 2C19.8 2 14.9 6.6 14.6 12.4C10.8 12.9 7.8 16.1 7.8 20C7.8 22.2 9.7 24 12 24Z"
                  fill="rgba(244,247,250,0.84)"
                />
                <path d="M18 29L16 35M26 29L24 35M34 29L32 35" stroke={TOKENS.iosBlue} strokeWidth="2.8" strokeLinecap="round" />
              </svg>
              <span style={{ fontSize: 28, fontWeight: 600, color: TOKENS.paper }}>{item.t}</span>
            </div>
          ))}
        </div>

        <HomeIndicator light={true} />
      </CameraRig>
    </AbsoluteFill>
  );
};
