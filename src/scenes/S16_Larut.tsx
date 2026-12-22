import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, Img, random } from 'remotion';
import { H, W } from '../config/timeline';
import { pulseWeighted } from '../data/audio';
import { FONT_STACKS, TOKENS } from '../design/tokens';
import { EASE_EXPO_OUT, clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, GenericWaveDropIcon, HomeIndicator, StatusBar } from '../components/ios';
import { WaterDroplets } from '../components/fx';

/** S16 — Larut (17.64–20.43 dtk | frame 1058–1226) */
export const S16_Larut: React.FC = () => {
  const { sceneFrame, dur, globalTime, photos, photoDim } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const pullScale = clampInterpolate(p, [0, 0.85], [1.2, 1.0], EASE_EXPO_OUT);
  const washY = clampInterpolate(p, [0.06, 0.86], [-1200, 80], Easing.inOut(Easing.ease));
  const fadeOut = clampInterpolate(globalTime, [19.6, 20.43], [1, 0]);
  const uiDissolveBlur = clampInterpolate(p, [0.22, 0.88], [0, 14]);
  const uiFade = clampInterpolate(p, [0.3, 0.88], [1, 0.16]);

  const streams = useMemo(
    () =>
      Array.from({ length: 36 }).map((_, i) => ({
        x: (i / 36) * W + random(`s16-sx-${i}`) * 34,
        w: 18 + random(`s16-sw-${i}`) * 52,
        len: 280 + random(`s16-sl-${i}`) * 540,
        spd: 1.0 + random(`s16-sv-${i}`) * 0.65,
        delay: random(`s16-sd-${i}`) * 0.25,
        op: 0.18 + random(`s16-so-${i}`) * 0.34,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <CameraRig mode="still" still={true} scale={pullScale} shake={beat * 1.4}>
          {photos.wallpaper && (
            <Img
              src={photos.wallpaper}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter:
                  uiDissolveBlur > 0.2
                    ? `blur(${(uiDissolveBlur * 0.9).toFixed(1)}px) brightness(0.66)`
                    : 'brightness(0.76)',
              }}
            />
          )}
          <AbsoluteFill
            style={{
              background: photos.wallpaper
                ? `linear-gradient(180deg, rgba(5,8,15,${(photoDim * 0.95).toFixed(2)}) 0%, rgba(13,27,46,${(photoDim * 0.72).toFixed(2)}) 50%, rgba(5,8,15,${Math.min(0.92, photoDim + 0.24).toFixed(2)}) 100%)`
                : `
                  radial-gradient(ellipse 75% 85% at 44% 32%, rgba(47,93,138,0.78) 0%, rgba(13,27,46,0.92) 52%, ${TOKENS.ink} 100%),
                  radial-gradient(circle at 80% 72%, rgba(255,180,92,0.12) 0%, rgba(5,8,15,0) 56%)
                `,
            }}
          />

          <AbsoluteFill
            style={{
              filter: uiDissolveBlur > 0.2 ? `blur(${uiDissolveBlur.toFixed(1)}px)` : 'none',
              opacity: uiFade,
            }}
          >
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
              <div style={{ fontSize: 36, fontWeight: 600, color: 'rgba(244,247,250,0.86)', marginBottom: -4 }}>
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
                background: 'linear-gradient(155deg, rgba(20,38,62,0.68) 0%, rgba(10,20,36,0.64) 100%)',
                border: '1px solid rgba(244,247,250,0.2)',
                display: 'flex',
                flexDirection: 'column',
                gap: 22,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <GenericWaveDropIcon size={58} />
                <span style={{ fontFamily: FONT_STACKS.ios, fontSize: 26, color: 'rgba(169,199,224,0.72)' }}>
                  22:14
                </span>
              </div>
              <div style={{ height: 140 }} />
            </div>

            <HomeIndicator light={true} />
          </AbsoluteFill>

          <div
            style={{
              position: 'absolute',
              left: 832,
              right: 162,
              top: 454,
            }}
          >
            <LyricLine variant="melt" />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: washY,
              height: 1280,
              background:
                'linear-gradient(180deg, rgba(5,8,15,0.78) 0%, rgba(13,27,46,0.42) 55%, rgba(169,199,224,0.18) 92%, rgba(244,247,250,0) 100%)',
              pointerEvents: 'none',
            }}
          />
          <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
            {streams.map((st, i) => {
              const localP = Math.max(0, p - st.delay) * st.spd;
              const y = clampInterpolate(localP, [0, 0.9], [-st.len, H + 160]);
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: st.x,
                    top: y,
                    width: st.w,
                    height: st.len,
                    borderRadius: st.w,
                    background: `linear-gradient(180deg, rgba(169,199,224,0) 0%, rgba(169,199,224,${st.op}) 68%, rgba(244,247,250,${(st.op * 1.4).toFixed(3)}) 100%)`,
                    boxShadow: 'inset 0 -8px 18px rgba(255,255,255,0.28)',
                  }}
                />
              );
            })}
          </AbsoluteFill>
          <WaterDroplets count={48} seedPrefix="s16-d" sliding={true} tint="rgba(244,247,250,0.34)" />
        </CameraRig>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
