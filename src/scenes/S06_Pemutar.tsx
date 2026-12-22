import React from 'react';
import { AbsoluteFill, Img } from 'remotion';
import { TOTAL_SECONDS } from '../config/timeline';
import { pulseWeighted, rmsAt } from '../data/audio';
import { FONT_STACKS, TOKENS } from '../design/tokens';
import { clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, GenericWaveDropIcon, HomeIndicator, StatusBar } from '../components/ios';

/** S06 — Pemutar (6.52–7.64 dtk | frame 391–458) */
export const S06_Pemutar: React.FC = () => {
  const { sceneFrame, dur, globalTime, photos, photoDim } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const energy = rmsAt(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const rotY = clampInterpolate(p, [0, 1], [-16, 10]);
  const rotX = clampInterpolate(p, [0, 1], [3, -2]);
  const camScale = 1.07 + beat * 0.02;
  const shimmerX = clampInterpolate(p, [0, 1], [-480, 1760]);

  const elapsedSec = Math.max(0, globalTime);
  const remSec = Math.max(0, TOTAL_SECONDS - elapsedSec);
  const fmtTimer = (s: number): string =>
    `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const progPct = Math.min(100, Math.max(0, (elapsedSec / TOTAL_SECONDS) * 100));

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.ink, overflow: 'hidden' }}>
      <CameraRig
        mode="still"
        still={true}
        rotateY={rotY}
        rotateX={rotX}
        scale={camScale}
        shake={beat * 2.1}
        pulseScale={0.01}
        pulseShake={1.0}
      >
        <AbsoluteFill style={{ borderRadius: 48, overflow: 'hidden', backgroundColor: TOKENS.ink }}>
          {photos.album && (
            <Img
              src={photos.album}
              style={{
                position: 'absolute',
                inset: -40,
                width: 'calc(100% + 80px)',
                height: 'calc(100% + 80px)',
                objectFit: 'cover',
                filter: 'blur(64px) saturate(1.45)',
                transform: `scale(${(1.06 + energy * 0.08).toFixed(3)})`,
              }}
            />
          )}
          <AbsoluteFill
            style={{
              background: photos.album
                ? `radial-gradient(circle at 30% 45%, rgba(5,8,15,${(photoDim * 0.72).toFixed(2)}) 0%, rgba(5,8,15,${Math.min(0.88, photoDim + 0.24).toFixed(2)}) 85%)`
                : `
                  radial-gradient(circle at ${24 + Math.sin(globalTime * 1.2) * 10}% ${30 + energy * 8}%, rgba(10,132,255,${(0.46 + beat * 0.16).toFixed(3)}) 0%, rgba(13,27,46,0) 54%),
                  radial-gradient(circle at ${74 + Math.cos(globalTime * 0.9) * 10}% 64%, rgba(47,93,138,0.72) 0%, ${TOKENS.navy} 52%, ${TOKENS.ink} 100%),
                  linear-gradient(180deg, #0D1B2E 0%, #05080F 100%)
                `,
            }}
          />
        </AbsoluteFill>

        <StatusBar light={true} showTime={true} />
        <DynamicIsland />

        <div
          style={{
            position: 'absolute',
            top: 96,
            bottom: 110,
            left: 120,
            right: 120,
            display: 'flex',
            alignItems: 'center',
            gap: 92,
            fontFamily: FONT_STACKS.ios,
          }}
        >
          <div
            style={{
              width: 470,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 32,
            }}
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {photos.album ? (
                <div
                  style={{
                    width: 316,
                    height: 316,
                    borderRadius: 36,
                    overflow: 'hidden',
                    border: '1.5px solid rgba(244,247,250,0.28)',
                    boxShadow: `0 28px 72px rgba(5,8,15,0.68), 0 0 ${Math.round(beat * 44)}px rgba(10,132,255,0.34)`,
                    transform: `scale(${(1 + beat * 0.03).toFixed(3)})`,
                  }}
                >
                  <Img src={photos.album} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ) : (
                <GenericWaveDropIcon size={300} />
              )}
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: 10,
                  borderRadius: 99,
                  backgroundColor: 'rgba(244,247,250,0.2)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${progPct.toFixed(2)}%`,
                    height: '100%',
                    borderRadius: 99,
                    background: `linear-gradient(90deg, ${TOKENS.iosBlue} 0%, ${TOKENS.paper} 100%)`,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: shimmerX,
                    width: 140,
                    background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.55), rgba(255,255,255,0))',
                  }}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 24,
                  fontWeight: 600,
                  color: 'rgba(169,199,224,0.82)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <span>{fmtTimer(elapsedSec)}</span>
                <span>{`-${fmtTimer(remSec)}`}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 52 }}>
              <svg width="46" height="36" viewBox="0 0 40 30" fill={TOKENS.paper} opacity="0.9">
                <path d="M18 15L36 4V26L18 15Z" />
                <path d="M2 15L20 4V26L2 15Z" />
              </svg>
              <div
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(244,247,250,0.16)',
                  border: '1.5px solid rgba(244,247,250,0.28)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                }}
              >
                <div style={{ width: 10, height: 34, borderRadius: 4, backgroundColor: TOKENS.paper }} />
                <div style={{ width: 10, height: 34, borderRadius: 4, backgroundColor: TOKENS.paper }} />
              </div>
              <svg width="46" height="36" viewBox="0 0 40 30" fill={TOKENS.paper} opacity="0.9">
                <path d="M22 15L4 4V26L22 15Z" />
                <path d="M38 15L20 4V26L38 15Z" />
              </svg>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center' }}>
            <LyricLine variant="player" />
          </div>
        </div>

        <HomeIndicator light={true} />
      </CameraRig>
    </AbsoluteFill>
  );
};
