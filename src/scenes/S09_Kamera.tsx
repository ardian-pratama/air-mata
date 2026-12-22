import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, Img, random } from 'remotion';
import { H, W } from '../config/timeline';
import { pulseWeighted } from '../data/audio';
import { FONT_STACKS, TOKENS } from '../design/tokens';
import { clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, HomeIndicator, StatusBar } from '../components/ios';
import { WaterDroplets } from '../components/fx';

/** S09 — Kamera (9.86–10.97 dtk | frame 592–658) */
export const S09_Kamera: React.FC = () => {
  const { sceneFrame, dur, globalTime, photos, photoDim } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const camScale = clampInterpolate(
    p,
    [0, 0.24, 0.44, 0.56, 1],
    [1.2, 1.07, 1.11, 1.0, 1.0],
    Easing.inOut(Easing.ease)
  );
  const lockFrame = Math.round(dur * 0.52);
  const photoFocusBlur = clampInterpolate(
    sceneFrame,
    [0, lockFrame * 0.45, lockFrame * 0.78, lockFrame],
    [12, 2.2, 5.2, 0]
  );
  const shutterPress = clampInterpolate(sceneFrame, [dur - 12, dur - 6, dur - 2], [0, 1, 0.4]);

  const bokeh = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        x: random(`s09-bx-${i}`) * (W - 260),
        y: 40 + random(`s09-by-${i}`) * (H - 80),
        r: 48 + random(`s09-br-${i}`) * 120,
        warm: i % 3 === 0,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000', overflow: 'hidden' }}>
      <CameraRig mode="still" still={true} scale={camScale} shake={beat * 1.4} originX="43%" originY="50%">
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 250,
            overflow: 'hidden',
            background: 'radial-gradient(ellipse 90% 70% at 50% 45%, #16304E 0%, #0A1525 56%, #03060B 100%)',
          }}
        >
          {photos.camera && (
            <>
              <Img
                src={photos.camera}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: photoFocusBlur > 0.2 ? `blur(${photoFocusBlur.toFixed(1)}px)` : 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: `rgba(5,8,15,${(photoDim * 0.85).toFixed(2)})`,
                }}
              />
            </>
          )}
          {bokeh.map((b, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: b.x - b.r + Math.sin(globalTime * 0.9 + i) * 14,
                top: b.y - b.r + Math.cos(globalTime * 0.7 + i) * 10,
                width: b.r * 2,
                height: b.r * 2,
                borderRadius: '50%',
                background: b.warm
                  ? 'radial-gradient(circle, rgba(255,180,92,0.22) 0%, rgba(255,180,92,0) 70%)'
                  : 'radial-gradient(circle, rgba(169,199,224,0.22) 0%, rgba(169,199,224,0) 70%)',
              }}
            />
          ))}
          <WaterDroplets count={24} seedPrefix="s09-w" sliding={false} tint="rgba(244,247,250,0.2)" />

          <div style={{ position: 'absolute', left: '33.33%', top: 0, bottom: 0, width: 1.5, backgroundColor: 'rgba(244,247,250,0.14)' }} />
          <div style={{ position: 'absolute', left: '66.66%', top: 0, bottom: 0, width: 1.5, backgroundColor: 'rgba(244,247,250,0.14)' }} />
          <div style={{ position: 'absolute', top: '33.33%', left: 0, right: 0, height: 1.5, backgroundColor: 'rgba(244,247,250,0.14)' }} />
          <div style={{ position: 'absolute', top: '66.66%', left: 0, right: 0, height: 1.5, backgroundColor: 'rgba(244,247,250,0.14)' }} />

          <AbsoluteFill
            style={{
              paddingLeft: 130,
              paddingRight: 80,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LyricLine variant="camera" />
          </AbsoluteFill>

          <div
            style={{
              position: 'absolute',
              bottom: 46,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              backgroundColor: 'rgba(5,8,15,0.52)',
              borderRadius: 99,
              padding: '6px 12px',
              fontFamily: FONT_STACKS.ios,
              fontWeight: 700,
            }}
          >
            <span style={{ fontSize: 24, color: 'rgba(244,247,250,0.72)', width: 48, textAlign: 'center' }}>0.5</span>
            <span
              style={{
                fontSize: 26,
                color: TOKENS.iosYellow,
                width: 58,
                height: 58,
                borderRadius: '50%',
                backgroundColor: 'rgba(5,8,15,0.72)',
                border: '1.5px solid rgba(255,214,10,0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              1×
            </span>
            <span style={{ fontSize: 24, color: 'rgba(244,247,250,0.72)', width: 48, textAlign: 'center' }}>2</span>
          </div>
        </div>
      </CameraRig>

      <StatusBar light={true} showTime={true} />
      <DynamicIsland />

      <div
        style={{
          position: 'absolute',
          top: 130,
          bottom: 130,
          left: 34,
          width: 72,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
          <path d="M13 2L4.5 13H11.5L10.5 22L19.5 10.5H12.5L13 2Z" stroke={TOKENS.paper} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M3 3L21 21" stroke={TOKENS.paper} strokeWidth="1.9" strokeLinecap="round" />
        </svg>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            backgroundColor: 'rgba(244,247,250,0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M9 6L15 12L9 18" stroke={TOKENS.paper} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke={TOKENS.paper} strokeWidth="1.7" strokeDasharray="3 3" />
          <circle cx="12" cy="12" r="5" stroke={TOKENS.paper} strokeWidth="1.9" />
          <circle cx="12" cy="12" r="1.8" fill={TOKENS.paper} />
        </svg>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: 250,
          backgroundColor: 'rgba(0,0,0,0.94)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 34,
          padding: '80px 0 40px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            fontFamily: FONT_STACKS.ios,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.08em',
          }}
        >
          <span style={{ color: 'rgba(244,247,250,0.52)' }}>VIDEO</span>
          <span style={{ color: TOKENS.iosYellow }}>FOTO</span>
          <span style={{ color: 'rgba(244,247,250,0.52)' }}>POTRET</span>
        </div>

        <div
          style={{
            width: 132,
            height: 132,
            borderRadius: '50%',
            border: '7px solid rgba(244,247,250,0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 106,
              height: 106,
              borderRadius: '50%',
              backgroundColor: TOKENS.paper,
              transform: `scale(${(1 - shutterPress * 0.14).toFixed(3)})`,
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 14,
              overflow: 'hidden',
              background: `linear-gradient(145deg, ${TOKENS.tide} 0%, ${TOKENS.navy} 100%)`,
              border: '2px solid rgba(244,247,250,0.28)',
            }}
          >
            {photos.camera && (
              <Img src={photos.camera} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </div>
        </div>
      </div>

      <HomeIndicator light={true} />
    </AbsoluteFill>
  );
};
