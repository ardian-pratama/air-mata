import React, { useMemo } from 'react';
import { AbsoluteFill, Img, random } from 'remotion';
import { getGalleryPhotoPool } from '../config/media';
import { pulseWeighted } from '../data/audio';
import { FONT_STACKS, SAFE_AREA, TOKENS } from '../design/tokens';
import { EASE_EXPO_OUT, clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, HomeIndicator, StatusBar } from '../components/ios';

/** S10 — Galeri (10.97–12.07 dtk | frame 658–724) */
export const S10_Galeri: React.FC = () => {
  const { sceneFrame, dur, globalTime, photos } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;
  const galleryPool = getGalleryPhotoPool(photos);

  const pullScale = clampInterpolate(p, [0, 0.85], [2.6, 1.0], EASE_EXPO_OUT);

  const fillerTiles = useMemo(
    () =>
      Array.from({ length: 10 }).map((_, i) => ({
        a: random(`s10-fa-${i}`) > 0.4 ? '#0D1B2E' : '#162C46',
        b: random(`s10-fb-${i}`) > 0.65 ? '#2F5D8A' : '#060C16',
        orbX: random(`s10-fx-${i}`) * 80,
        orbY: random(`s10-fy-${i}`) * 80,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#04070D', overflow: 'hidden' }}>
      <CameraRig mode="still" still={true} scale={pullScale} shake={beat * 1.8} originX="50%" originY="50%">
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, #091220 0%, #04070D 52%, #020408 100%)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            top: 162,
            left: 180,
            right: 180,
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 16,
            opacity: galleryPool.length > 0 ? 0.62 : 0.46,
          }}
        >
          {fillerTiles.slice(0, 5).map((ft, i) => {
            const tilePhoto = galleryPool.length > 0 ? galleryPool[i % galleryPool.length] : null;
            return (
              <div
                key={`top-${i}`}
                style={{
                  height: 112,
                  borderRadius: 16,
                  background: `linear-gradient(145deg, ${ft.a} 0%, ${ft.b} 100%)`,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {tilePhoto ? (
                  <Img
                    src={tilePhoto}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.75)' }}
                  />
                ) : (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${ft.orbX}%`,
                      top: `${ft.orbY}%`,
                      width: 90,
                      height: 90,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, rgba(169,199,224,0.28) 0%, rgba(169,199,224,0) 70%)',
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        <AbsoluteFill
          style={{
            top: 290,
            bottom: 170,
            left: SAFE_AREA.left,
            right: SAFE_AREA.right,
            height: 'auto',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LyricLine variant="gallery" />
        </AbsoluteFill>

        <div
          style={{
            position: 'absolute',
            bottom: 120,
            left: 180,
            right: 180,
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 16,
            opacity: galleryPool.length > 0 ? 0.56 : 0.4,
          }}
        >
          {fillerTiles.slice(5, 10).map((ft, i) => {
            const tilePhoto = galleryPool.length > 0 ? galleryPool[(i + 5) % galleryPool.length] : null;
            return (
              <div
                key={`bot-${i}`}
                style={{
                  height: 102,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: `linear-gradient(145deg, ${ft.b} 0%, ${ft.a} 100%)`,
                }}
              >
                {tilePhoto && (
                  <Img
                    src={tilePhoto}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.7)' }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </CameraRig>

      <StatusBar light={true} showTime={true} />
      <DynamicIsland />

      <div
        style={{
          position: 'absolute',
          top: 86,
          left: 64,
          right: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: FONT_STACKS.ios,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              backgroundColor: 'rgba(20,30,46,0.78)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(244,247,250,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="22" height="26" viewBox="0 0 24 30" fill="none">
              <path d="M16 5L6 15L16 25" stroke={TOKENS.paper} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontSize: 30, fontWeight: 700, color: TOKENS.paper }}>21 Des</span>
        </div>

        <div
          style={{
            padding: '10px 26px',
            borderRadius: 99,
            backgroundColor: 'rgba(20,30,46,0.78)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(244,247,250,0.18)',
            fontSize: 28,
            fontWeight: 600,
            color: TOKENS.paper,
          }}
        >
          Pilih
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 42,
          left: '50%',
          transform: 'translateX(-50%)',
          height: 66,
          borderRadius: 99,
          padding: '0 44px',
          backgroundColor: 'rgba(14,22,36,0.82)',
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
          border: '1px solid rgba(244,247,250,0.16)',
          display: 'flex',
          alignItems: 'center',
          gap: 72,
        }}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill={TOKENS.iosBlue}>
          <rect x="3" y="3" width="7" height="7" rx="1.8" />
          <rect x="14" y="3" width="7" height="7" rx="1.8" />
          <rect x="3" y="14" width="7" height="7" rx="1.8" />
          <rect x="14" y="14" width="7" height="7" rx="1.8" />
        </svg>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <rect x="4" y="6" width="16" height="14" rx="3" stroke={TOKENS.mist} strokeWidth="2.1" />
          <path d="M8 3H16" stroke={TOKENS.mist} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <circle cx="11" cy="11" r="6.8" stroke={TOKENS.mist} strokeWidth="2.2" />
          <path d="M16.2 16.2L20.5 20.5" stroke={TOKENS.mist} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>

      <HomeIndicator light={true} />
    </AbsoluteFill>
  );
};
