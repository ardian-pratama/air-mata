import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { H, TRANSITION_HALF, W, type SceneConfig, type TransitionType } from '../config/timeline';
import { TOKENS } from '../design/tokens';
import { EASE_EXPO_OUT, EASE_WHIP, clampInterpolate } from '../design/motion';

export interface TransitionProps {
  typeIn: TransitionType | null;
  typeOut: TransitionType | null;
  sceneFrame: number;
  dur: number;
  globalFrame: number;
  boundaryIn: number;
  boundaryOut: number;
  children: React.ReactNode;
}

/** Menentukan zIndex agar setiap pergantian transisi berlapis akurat tanpa gap. */
export function getSceneZIndex(scene: SceneConfig, globalFrame: number): number {
  const isEntering =
    scene.typeIn !== null &&
    globalFrame >= scene.start - TRANSITION_HALF &&
    globalFrame < scene.start + TRANSITION_HALF;
  const isExiting =
    scene.typeOut !== null &&
    globalFrame >= scene.end - TRANSITION_HALF &&
    globalFrame < scene.end + TRANSITION_HALF;

  if (isExiting) {
    if (
      scene.typeOut === 'ZOOM_THROUGH' ||
      scene.typeOut === 'SLICE' ||
      scene.typeOut === 'CARET_ZOOM' ||
      scene.typeOut === 'SHEET_DOWN' ||
      scene.typeOut === 'SPIN' ||
      scene.typeOut === 'TILE_DIVE' ||
      scene.typeOut === 'CARD_DIVE'
    ) {
      return 30;
    }
    return 12;
  }

  if (isEntering) {
    if (
      scene.typeIn === 'RIPPLE' ||
      scene.typeIn === 'WAVE_WIPE' ||
      scene.typeIn === 'KEYBOARD_PUSH' ||
      scene.typeIn === 'WHIP_LEFT'
    ) {
      return 32;
    }
    return 10;
  }

  return 20;
}

export const Transition: React.FC<TransitionProps> = ({
  typeIn,
  typeOut,
  sceneFrame,
  dur,
  globalFrame,
  boundaryIn,
  boundaryOut,
  children,
}) => {
  const inP = typeIn ? clampInterpolate(sceneFrame, [-TRANSITION_HALF, TRANSITION_HALF], [0, 1]) : 1;
  const outP =
    typeOut && typeOut !== 'FADE'
      ? clampInterpolate(sceneFrame, [dur - TRANSITION_HALF, dur + TRANSITION_HALF], [0, 1])
      : 0;

  let opacity = 1;
  let transform = '';
  let transformOrigin = '50% 50%';
  let clipPath = 'none';
  let borderRadius = 0;
  let boxShadow = 'none';
  let filter = 'none';
  let extraOverlay: React.ReactNode = null;
  let sliceMode = false;
  let spinTrailMode = false;

  // --- TRANSISI MASUK ---
  if (typeIn && inP < 1) {
    if (typeIn === 'ZOOM_THROUGH') {
      const sc = clampInterpolate(inP, [0, 1], [0.92, 1], EASE_EXPO_OUT);
      transform += ` scale(${sc.toFixed(4)})`;
      opacity = clampInterpolate(inP, [0, 0.7], [0.45, 1]);
    } else if (typeIn === 'WHIP_LEFT') {
      const tx = clampInterpolate(inP, [0, 1], [W, 0], EASE_WHIP);
      transform += ` translate3d(${tx.toFixed(1)}px, 0, 0)`;
    } else if (typeIn === 'SLICE') {
      const sc = clampInterpolate(inP, [0, 1], [1.04, 1], EASE_EXPO_OUT);
      transform += ` scale(${sc.toFixed(4)})`;
    } else if (typeIn === 'CARET_ZOOM') {
      const sc = clampInterpolate(inP, [0, 1], [0.88, 1], EASE_EXPO_OUT);
      transform += ` scale(${sc.toFixed(4)})`;
    } else if (typeIn === 'RIPPLE') {
      const radiusPx = clampInterpolate(inP, [0, 1], [0, 1180], EASE_EXPO_OUT);
      const ringAlpha = clampInterpolate(inP, [0, 0.25, 0.85, 1], [0.95, 0.82, 0.35, 0]);
      clipPath = `circle(${radiusPx.toFixed(1)}px at 50% 50%)`;
      extraOverlay = (
        <AbsoluteFill style={{ pointerEvents: 'none', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              width: radiusPx * 2,
              height: radiusPx * 2,
              borderRadius: '50%',
              border: `10px solid rgba(244,247,250,${ringAlpha.toFixed(3)})`,
              boxShadow: `0 0 48px rgba(10,132,255,${(ringAlpha * 0.85).toFixed(3)}), inset 0 0 28px rgba(169,199,224,${(ringAlpha * 0.6).toFixed(3)})`,
              boxSizing: 'border-box',
            }}
          />
        </AbsoluteFill>
      );
    } else if (typeIn === 'SHEET_DOWN') {
      const sc = clampInterpolate(inP, [0, 1], [0.94, 1], EASE_EXPO_OUT);
      transform += ` scale(${sc.toFixed(4)})`;
    } else if (typeIn === 'LIGHTNING') {
      if (globalFrame < boundaryIn) opacity = 0;
    } else if (typeIn === 'SPIN') {
      const rot = clampInterpolate(inP, [0, 1], [-22, 0], EASE_EXPO_OUT);
      const sc = clampInterpolate(inP, [0, 1], [0.82, 1], EASE_EXPO_OUT);
      transform += ` rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      opacity = clampInterpolate(inP, [0, 0.55], [0, 1]);
    } else if (typeIn === 'SHUTTER') {
      if (globalFrame < boundaryIn) opacity = 0;
    } else if (typeIn === 'TILE_DIVE') {
      const sc = clampInterpolate(inP, [0, 1], [0.82, 1], EASE_EXPO_OUT);
      transform += ` scale(${sc.toFixed(4)})`;
      opacity = clampInterpolate(inP, [0, 0.5], [0.3, 1]);
    } else if (typeIn === 'WAVE_WIPE') {
      const baseX = clampInterpolate(inP, [0, 1], [-18, 122], EASE_EXPO_OUT);
      const pts: string[] = [];
      for (let i = 0; i <= 10; i++) {
        const yPct = i * 10;
        const wave = Math.sin((i / 10) * Math.PI * 3 + globalFrame * 0.45) * 6;
        pts.push(`${(baseX + wave).toFixed(2)}% ${yPct}%`);
      }
      pts.push('0% 100%', '0% 0%');
      clipPath = `polygon(${pts.join(', ')})`;
      extraOverlay = (
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <path
            d={Array.from({ length: 11 })
              .map((_, i) => {
                const y = (i / 10) * H;
                const x = ((baseX + Math.sin((i / 10) * Math.PI * 3 + globalFrame * 0.45) * 6) / 100) * W;
                return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(' ')}
            fill="none"
            stroke={TOKENS.mist}
            strokeWidth="12"
            opacity={clampInterpolate(inP, [0, 0.2, 0.9, 1], [0, 0.88, 0.72, 0])}
          />
        </svg>
      );
    } else if (typeIn === 'GLITCH') {
      if (globalFrame < boundaryIn) opacity = 0;
    } else if (typeIn === 'KEYBOARD_PUSH') {
      const ty = clampInterpolate(inP, [0, 1], [H, 0], EASE_WHIP);
      transform += ` translate3d(0, ${ty.toFixed(1)}px, 0)`;
    } else if (typeIn === 'CARD_DIVE') {
      const sc = clampInterpolate(inP, [0, 1], [0.9, 1], EASE_EXPO_OUT);
      transform += ` scale(${sc.toFixed(4)})`;
      opacity = clampInterpolate(inP, [0, 0.65], [0, 1]);
    } else if (typeIn === 'HIT_FLASH') {
      if (globalFrame < boundaryIn) opacity = 0;
    }
  }

  // --- TRANSISI KELUAR ---
  if (typeOut && outP > 0) {
    if (typeOut === 'ZOOM_THROUGH') {
      transformOrigin = '68% 50%';
      const sc = clampInterpolate(outP, [0, 1], [1, 3.6], Easing.bezier(0.65, 0, 0.9, 0.35));
      transform += ` scale(${sc.toFixed(4)})`;
      opacity = clampInterpolate(outP, [0, 0.42, 1], [1, 0.95, 0]);
    } else if (typeOut === 'WHIP_LEFT') {
      const tx = clampInterpolate(outP, [0, 1], [0, -W], EASE_WHIP);
      transform += ` translate3d(${tx.toFixed(1)}px, 0, 0)`;
      filter = `blur(${clampInterpolate(outP, [0, 0.5, 1], [0, 8, 2]).toFixed(1)}px)`;
    } else if (typeOut === 'SLICE') {
      sliceMode = true;
    } else if (typeOut === 'CARET_ZOOM') {
      const sc = clampInterpolate(outP, [0, 1], [1, 2.2], Easing.bezier(0.6, 0, 0.9, 0.4));
      transform += ` scale(${sc.toFixed(4)})`;
      extraOverlay = (
        <AbsoluteFill style={{ pointerEvents: 'none', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              width: clampInterpolate(outP, [0, 0.72, 1], [12, W, W + 240], Easing.bezier(0.6, 0, 0.85, 0.3)),
              height: clampInterpolate(outP, [0, 0.72, 1], [96, H, H + 180], Easing.bezier(0.6, 0, 0.85, 0.3)),
              borderRadius: clampInterpolate(outP, [0, 0.85], [10, 0]),
              backgroundColor: TOKENS.iosYellow,
              opacity: clampInterpolate(outP, [0, 0.2, 0.82, 1], [0, 0.95, 0.92, 0]),
              boxShadow: '0 0 80px rgba(255,214,10,0.75)',
            }}
          />
        </AbsoluteFill>
      );
    } else if (typeOut === 'RIPPLE') {
      const sc = clampInterpolate(outP, [0, 1], [1, 1.09], EASE_EXPO_OUT);
      const ringR = clampInterpolate(outP, [0, 1], [60, 1220], EASE_EXPO_OUT);
      transform += ` scale(${sc.toFixed(4)})`;
      extraOverlay = (
        <AbsoluteFill style={{ pointerEvents: 'none', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              width: ringR * 2,
              height: ringR * 2,
              borderRadius: '50%',
              border: `6px solid rgba(169,199,224,${clampInterpolate(outP, [0, 0.25, 1], [0, 0.65, 0]).toFixed(3)})`,
            }}
          />
        </AbsoluteFill>
      );
    } else if (typeOut === 'SHEET_DOWN') {
      const ty = clampInterpolate(outP, [0, 1], [0, H + 80], EASE_WHIP);
      transform += ` translate3d(0, ${ty.toFixed(1)}px, 0)`;
      borderRadius = Math.round(clampInterpolate(outP, [0, 0.35], [0, 52]));
      boxShadow = '0 -24px 72px rgba(5,8,15,0.68)';
    } else if (typeOut === 'LIGHTNING') {
      if (globalFrame >= boundaryOut) opacity = 0;
      const isBoltFrame = globalFrame >= boundaryOut - 2 && globalFrame <= boundaryOut + 1;
      const flashOp = isBoltFrame ? clampInterpolate(Math.abs(globalFrame - boundaryOut), [0, 2], [0.98, 0.72]) : 0;
      extraOverlay = (
        <AbsoluteFill style={{ pointerEvents: 'none', opacity: flashOp }}>
          <AbsoluteFill style={{ backgroundColor: '#FFFFFF' }} />
          {isBoltFrame && (
            <svg
              width={W}
              height={H}
              viewBox={`0 0 ${W} ${H}`}
              style={{ position: 'absolute', inset: 0, opacity: 0.92 }}
            >
              <path
                d="M1200 0 L980 250 L1140 270 L860 560 L1020 580 L760 880 L890 900 L680 1080"
                fill="none"
                stroke={TOKENS.mist}
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.45"
              />
              <path
                d="M1200 0 L980 250 L1140 270 L860 560 L1020 580 L760 880 L890 900 L680 1080"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M980 250 L1320 420 L1240 465 L1460 630"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.78"
              />
            </svg>
          )}
        </AbsoluteFill>
      );
    } else if (typeOut === 'SPIN') {
      spinTrailMode = true;
    } else if (typeOut === 'SHUTTER') {
      if (globalFrame >= boundaryOut) opacity = 0;
    } else if (typeOut === 'TILE_DIVE') {
      const sc = clampInterpolate(outP, [0, 1], [1, 4.4], Easing.bezier(0.6, 0, 0.9, 0.35));
      transform += ` scale(${sc.toFixed(4)})`;
      opacity = clampInterpolate(outP, [0, 0.55, 1], [1, 0.9, 0]);
    } else if (typeOut === 'WAVE_WIPE') {
      const sc = clampInterpolate(outP, [0, 1], [1, 1.04]);
      transform += ` scale(${sc.toFixed(4)})`;
    } else if (typeOut === 'GLITCH') {
      if (globalFrame >= boundaryOut) opacity = 0;
    } else if (typeOut === 'KEYBOARD_PUSH') {
      const ty = clampInterpolate(outP, [0, 1], [0, -H], EASE_WHIP);
      transform += ` translate3d(0, ${ty.toFixed(1)}px, 0)`;
    } else if (typeOut === 'CARD_DIVE') {
      const sc = clampInterpolate(outP, [0, 1], [1, 2.8], Easing.bezier(0.65, 0, 0.9, 0.35));
      transform += ` scale(${sc.toFixed(4)})`;
      opacity = clampInterpolate(outP, [0, 0.6, 1], [1, 0.85, 0]);
      filter = `blur(${clampInterpolate(outP, [0, 1], [0, 8]).toFixed(1)}px)`;
    } else if (typeOut === 'HIT_FLASH') {
      if (globalFrame >= boundaryOut) opacity = 0;
    }
  }

  // Render khusus SLICE: 7 irisan horizontal bergeser selang-seling
  if (sliceMode) {
    const slices = 7;
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
        {Array.from({ length: slices }).map((_, i) => {
          const topPct = (i / slices) * 100;
          const bottomPct = 100 - ((i + 1) / slices) * 100;
          const dir = i % 2 === 0 ? -1 : 1;
          const tx = clampInterpolate(outP, [0, 1], [0, dir * W * 1.12], EASE_WHIP);
          return (
            <AbsoluteFill
              key={i}
              style={{
                clipPath: `inset(${topPct.toFixed(3)}% 0 ${bottomPct.toFixed(3)}% 0)`,
                transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
                opacity: clampInterpolate(outP, [0, 0.82, 1], [1, 0.92, 0]),
              }}
            >
              {children}
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    );
  }

  // Render khusus SPIN: rotasi 90° + skala 1.6 dengan 5 salinan trail (0.4 -> 0.08)
  if (spinTrailMode) {
    const trailAlphas = [0.08, 0.14, 0.22, 0.3, 0.4];
    const mainRot = clampInterpolate(outP, [0, 1], [0, 90], EASE_WHIP);
    const mainSc = clampInterpolate(outP, [0, 1], [1, 1.6], EASE_WHIP);
    const mainOp = clampInterpolate(outP, [0, 0.65, 1], [1, 0.78, 0]);
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
        {trailAlphas.map((alpha, idx) => {
          const lagP = Math.max(0, outP - (5 - idx) * 0.055);
          const rot = clampInterpolate(lagP, [0, 1], [0, 90], EASE_WHIP);
          const sc = clampInterpolate(lagP, [0, 1], [1, 1.6], EASE_WHIP);
          return (
            <AbsoluteFill
              key={idx}
              style={{
                transform: `rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`,
                opacity: alpha * (1 - outP * 0.72),
              }}
            >
              {children}
            </AbsoluteFill>
          );
        })}
        <AbsoluteFill
          style={{
            transform: `rotate(${mainRot.toFixed(2)}deg) scale(${mainSc.toFixed(4)})`,
            opacity: mainOp,
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ overflow: borderRadius > 0 ? 'hidden' : 'visible', borderRadius, boxShadow }}>
      <AbsoluteFill
        style={{
          opacity,
          transformOrigin,
          transform: transform || 'none',
          clipPath,
          filter,
        }}
      >
        {children}
      </AbsoluteFill>
      {extraOverlay}
    </AbsoluteFill>
  );
};
