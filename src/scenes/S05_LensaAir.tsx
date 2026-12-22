import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, Img, random } from 'remotion';
import { H, W } from '../config/timeline';
import { pulseWeighted, rmsAt } from '../data/audio';
import { SAFE_AREA, TOKENS } from '../design/tokens';
import { EASE_EXPO_OUT, clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { WaterDroplets } from '../components/fx';

/** S05 — Lensa Air (5.41–6.52 dtk | frame 325–391) */
export const S05_LensaAir: React.FC = () => {
  const { sceneFrame, dur, globalTime, photos, photoDim } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const energy = rmsAt(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const lensX = clampInterpolate(p, [0, 1], [540, 1380], Easing.inOut(Easing.ease)) + Math.sin(globalTime * 2.2) * 18;
  const lensY = 520 + Math.cos(globalTime * 1.7) * 28 + clampInterpolate(p, [0, 1], [-18, 18]);
  const lensR = 228 + beat * 16 + energy * 10;

  const lens2X = clampInterpolate(p, [0, 1], [1480, 440], Easing.inOut(Easing.ease));
  const lens2Y = 690 + Math.sin(globalTime * 2.8) * 18;
  const lens2R = 86 + beat * 8;

  const bokehOrbs = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        x: random(`s05-bx-${i}`) * W,
        y: random(`s05-by-${i}`) * H,
        r: 40 + random(`s05-br-${i}`) * 130,
        warm: i % 4 === 0,
      })),
    []
  );

  const entryRingR = clampInterpolate(sceneFrame, [0, 26], [34, 680], EASE_EXPO_OUT);
  const entryRingOp = clampInterpolate(sceneFrame, [0, 6, 26], [0, 0.72, 0]);
  const lyricStageStyle: React.CSSProperties = {
    paddingTop: SAFE_AREA.top,
    paddingBottom: SAFE_AREA.bottom,
    paddingLeft: SAFE_AREA.left,
    paddingRight: SAFE_AREA.right,
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.ink, overflow: 'hidden' }}>
      <CameraRig mode="macro" shake={beat * 2.2}>
        {photos.water && (
          <Img
            src={photos.water}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'blur(10px) saturate(1.06)',
              transform: `scale(${(1.05 + p * 0.04).toFixed(4)})`,
            }}
          />
        )}
        <AbsoluteFill
          style={{
            background: photos.water
              ? `rgba(5,8,15,${Math.min(0.84, photoDim + 0.16).toFixed(2)})`
              : 'radial-gradient(ellipse 85% 75% at 48% 42%, #1D3E63 0%, #0C1A2D 54%, #05080F 100%)',
          }}
        />
        {bokehOrbs.map((b, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x - b.r,
              top: b.y - b.r,
              width: b.r * 2,
              height: b.r * 2,
              borderRadius: '50%',
              background: b.warm
                ? 'radial-gradient(circle, rgba(255,180,92,0.16) 0%, rgba(255,180,92,0) 70%)'
                : 'radial-gradient(circle, rgba(169,199,224,0.18) 0%, rgba(169,199,224,0) 70%)',
            }}
          />
        ))}
        <WaterDroplets count={32} seedPrefix="s05-bg" sliding={true} tint="rgba(244,247,250,0.22)" />

        {entryRingOp > 0.02 && (
          <div
            style={{
              position: 'absolute',
              left: W / 2 - entryRingR,
              top: H / 2 - entryRingR,
              width: entryRingR * 2,
              height: entryRingR * 2,
              borderRadius: '50%',
              border: `5px solid rgba(169,199,224,${entryRingOp.toFixed(3)})`,
              boxShadow: `0 0 36px rgba(10,132,255,${(entryRingOp * 0.6).toFixed(3)})`,
              pointerEvents: 'none',
            }}
          />
        )}

        <AbsoluteFill style={lyricStageStyle}>
          <LyricLine variant="waterBase" />
        </AbsoluteFill>

        <AbsoluteFill
          style={{
            clipPath: `circle(${lensR.toFixed(1)}px at ${lensX.toFixed(1)}px ${lensY.toFixed(1)}px)`,
            pointerEvents: 'none',
          }}
        >
          {photos.water && (
            <Img
              src={photos.water}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'saturate(1.22) contrast(1.08)',
                transform: 'scale(1.25)',
                transformOrigin: `${lensX.toFixed(1)}px ${lensY.toFixed(1)}px`,
              }}
            />
          )}
          <AbsoluteFill
            style={{
              background: photos.water
                ? `rgba(13,27,46,${Math.max(0.18, photoDim * 0.56).toFixed(2)})`
                : `radial-gradient(circle at ${lensX}px ${lensY}px, rgba(47,93,138,0.48) 0%, rgba(13,27,46,0.72) 85%)`,
            }}
          />
          <AbsoluteFill
            style={{
              ...lyricStageStyle,
              transform: 'scale(1.25)',
              transformOrigin: `${lensX.toFixed(1)}px ${lensY.toFixed(1)}px`,
            }}
          >
            <LyricLine variant="waterLens" />
          </AbsoluteFill>
        </AbsoluteFill>

        <div
          style={{
            position: 'absolute',
            left: lensX - lensR,
            top: lensY - lensR,
            width: lensR * 2,
            height: lensR * 2,
            borderRadius: '50%',
            border: '3px solid rgba(244,247,250,0.42)',
            boxShadow:
              'inset 22px 26px 52px rgba(255,255,255,0.28), inset -20px -26px 46px rgba(5,8,15,0.58), 0 28px 66px rgba(5,8,15,0.62)',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '17%',
              top: '14%',
              width: '26%',
              height: '12%',
              borderRadius: '50%',
              transform: 'rotate(-32deg)',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: '16%',
              bottom: '16%',
              width: '18%',
              height: '8%',
              borderRadius: '50%',
              transform: 'rotate(-30deg)',
              background: 'radial-gradient(circle, rgba(169,199,224,0.55) 0%, rgba(169,199,224,0) 75%)',
            }}
          />
        </div>

        <AbsoluteFill
          style={{
            clipPath: `circle(${lens2R.toFixed(1)}px at ${lens2X.toFixed(1)}px ${lens2Y.toFixed(1)}px)`,
            pointerEvents: 'none',
          }}
        >
          {photos.water && (
            <Img
              src={photos.water}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'saturate(1.2)',
                transform: 'scale(1.25)',
                transformOrigin: `${lens2X.toFixed(1)}px ${lens2Y.toFixed(1)}px`,
              }}
            />
          )}
          <AbsoluteFill
            style={{
              ...lyricStageStyle,
              transform: 'scale(1.25)',
              transformOrigin: `${lens2X.toFixed(1)}px ${lens2Y.toFixed(1)}px`,
            }}
          >
            <LyricLine variant="waterLens" />
          </AbsoluteFill>
        </AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: lens2X - lens2R,
            top: lens2Y - lens2R,
            width: lens2R * 2,
            height: lens2R * 2,
            borderRadius: '50%',
            border: '2px solid rgba(244,247,250,0.34)',
            boxShadow: 'inset 8px 10px 22px rgba(255,255,255,0.24), inset -10px -12px 24px rgba(5,8,15,0.5)',
            pointerEvents: 'none',
          }}
        />
      </CameraRig>
    </AbsoluteFill>
  );
};
