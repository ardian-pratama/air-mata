import React from 'react';
import { AbsoluteFill, Img, spring, useVideoConfig } from 'remotion';
import { pulseWeighted, rmsAt } from '../data/audio';
import { FONT_STACKS, TOKENS } from '../design/tokens';
import { SPRING_SNAPPY, clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, GenericWaveDropIcon, HomeIndicator, StatusBar } from '../components/ios';
import { WaterDroplets } from '../components/fx';

/** S01 — Lockscreen (0.00–2.08 dtk | frame 0–125) */
export const S01_Lockscreen: React.FC = () => {
  const { fps } = useVideoConfig();
  const { sceneFrame, globalTime, dur, photos, photoDim } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const energy = rmsAt(globalTime);

  const cardEnter = spring({
    frame: sceneFrame - 6,
    fps,
    config: SPRING_SNAPPY,
    from: 0,
    to: 1,
  });
  const cardTx = clampInterpolate(cardEnter, [0, 1], [110, 0]);
  const cardOpacity = clampInterpolate(sceneFrame, [0, 14], [0, 1]);
  const glassDriftX = clampInterpolate(sceneFrame, [0, dur], [-36, 42]);
  const clockGlow = 0.25 + beat * 0.28 + energy * 0.14;
  const wpScale = clampInterpolate(sceneFrame, [0, dur], [1.03, 1.09]);

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.ink, overflow: 'hidden' }}>
      <CameraRig mode="rackFocus" shake={beat * 3.5} originX="68%" originY="50%">
        {photos.wallpaper && (
          <Img
            src={photos.wallpaper}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${wpScale.toFixed(4)})`,
              filter: 'saturate(1.06)',
            }}
          />
        )}
        <AbsoluteFill
          style={{
            background: photos.wallpaper
              ? `linear-gradient(180deg, rgba(5,8,15,${(photoDim * 0.92).toFixed(2)}) 0%, rgba(13,27,46,${(photoDim * 0.65).toFixed(2)}) 48%, rgba(5,8,15,${Math.min(0.86, photoDim + 0.18).toFixed(2)}) 100%)`
              : `
                radial-gradient(ellipse 75% 85% at ${44 + Math.sin(globalTime * 0.9) * 8}% 32%, rgba(47,93,138,0.82) 0%, rgba(13,27,46,0.92) 52%, ${TOKENS.ink} 100%),
                radial-gradient(circle at 82% 68%, rgba(255,180,92,${(0.14 + beat * 0.08).toFixed(3)}) 0%, rgba(5,8,15,0) 52%)
              `,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: -180 + glassDriftX,
            top: -260,
            width: 560,
            height: 1700,
            transform: 'rotate(24deg)',
            background: 'linear-gradient(90deg, rgba(169,199,224,0) 0%, rgba(169,199,224,0.12) 48%, rgba(169,199,224,0) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: -120 - glassDriftX * 0.7,
            top: -180,
            width: 340,
            height: 1600,
            transform: 'rotate(24deg)',
            background: 'linear-gradient(90deg, rgba(244,247,250,0) 0%, rgba(244,247,250,0.08) 50%, rgba(244,247,250,0) 100%)',
          }}
        />

        <WaterDroplets count={42} seedPrefix="s01-drop" sliding={true} />
        <StatusBar light={true} showTime={false} />
        <DynamicIsland />

        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 96,
            width: 640,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_STACKS.ios,
          }}
        >
          <svg width="36" height="42" viewBox="0 0 28 32" fill="none" style={{ marginBottom: 14, opacity: 0.9 }}>
            <path d="M8.5 14V9.5C8.5 6.46 10.96 4 14 4C16.7 4 18.95 5.94 19.41 8.5" stroke={TOKENS.paper} strokeWidth="2.4" strokeLinecap="round" />
            <rect x="5" y="14" width="18" height="14" rx="4" fill={TOKENS.paper} fillOpacity="0.92" />
          </svg>
          <div
            style={{
              fontSize: 36,
              fontWeight: 600,
              letterSpacing: '-0.015em',
              color: 'rgba(244,247,250,0.88)',
              marginBottom: -4,
            }}
          >
            Senin, 21 Des
          </div>
          <div
            style={{
              fontSize: 186,
              fontWeight: 700,
              letterSpacing: '-0.045em',
              lineHeight: 0.96,
              color: TOKENS.paper,
              fontVariantNumeric: 'tabular-nums',
              textShadow: `0 10px 44px rgba(169,199,224,${clockGlow.toFixed(3)}), 0 4px 20px rgba(5,8,15,0.45)`,
            }}
          >
            22:14
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 790,
            right: 120,
            top: 340,
            minHeight: 340,
            borderRadius: 36,
            padding: '34px 42px 38px',
            background: 'linear-gradient(155deg, rgba(20,38,62,0.72) 0%, rgba(10,20,36,0.68) 100%)',
            backdropFilter: 'blur(34px)',
            WebkitBackdropFilter: 'blur(34px)',
            border: '1px solid rgba(244,247,250,0.22)',
            boxShadow: `0 28px 68px rgba(5,8,15,0.58), inset 0 1px 0 rgba(255,255,255,0.28), 0 0 ${Math.round(beat * 44)}px rgba(10,132,255,0.24)`,
            transform: `translate3d(${cardTx.toFixed(1)}px, 0, 0) scale(${(1 + beat * 0.016).toFixed(4)})`,
            opacity: cardOpacity,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <GenericWaveDropIcon size={58} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                <div style={{ width: 168, height: 13, borderRadius: 99, backgroundColor: 'rgba(244,247,250,0.34)' }} />
                <div style={{ width: 104, height: 9, borderRadius: 99, backgroundColor: 'rgba(169,199,224,0.22)' }} />
              </div>
            </div>
            <span
              style={{
                fontFamily: FONT_STACKS.ios,
                fontSize: 26,
                fontWeight: 500,
                color: 'rgba(169,199,224,0.78)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              22:14
            </span>
          </div>

          <LyricLine variant="lockscreen" />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 96,
            right: 96,
            bottom: 52,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: '50%',
              backgroundColor: 'rgba(13,27,46,0.62)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(244,247,250,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <path
                d="M8 3H16V7L14 10V20C14 20.55 13.55 21 13 21H11C10.45 21 10 20.55 10 20V10L8 7V3Z"
                stroke={TOKENS.paper}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path d="M8 6.5H16" stroke={TOKENS.paper} strokeWidth="1.8" />
              <circle cx="12" cy="13.5" r="1.2" fill={TOKENS.paper} />
            </svg>
          </div>
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: '50%',
              backgroundColor: 'rgba(13,27,46,0.62)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(244,247,250,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 8.5C4 7.4 4.9 6.5 6 6.5H8.5L10 4.5H14L15.5 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z"
                stroke={TOKENS.paper}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="13" r="3.4" stroke={TOKENS.paper} strokeWidth="1.9" />
            </svg>
          </div>
        </div>

        <HomeIndicator light={true} />
      </CameraRig>
    </AbsoluteFill>
  );
};
