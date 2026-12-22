import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SAFE_AREA } from '../design/tokens';
import { clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';

/** S15 — Hening (16.52–17.64 dtk | frame 991–1058) — Sela tanpa hentakan */
export const S15_Hening: React.FC = () => {
  const { sceneFrame, dur } = useSceneInfo();
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const slowScale = clampInterpolate(p, [0, 1], [1.0, 1.032]);
  const breathAlpha = 0.14 + Math.sin(p * Math.PI) * 0.1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#03060D', overflow: 'hidden' }}>
      <CameraRig mode="still" still={true} scale={slowScale} audioReact={false}>
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 68% 60% at 50% 50%, rgba(28,54,88,${breathAlpha.toFixed(3)}) 0%, #050912 62%, #020408 100%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, 84px)',
            width: clampInterpolate(p, [0, 1], [280, 720]),
            height: 1.5,
            background: 'linear-gradient(90deg, rgba(169,199,224,0), rgba(169,199,224,0.34), rgba(169,199,224,0))',
          }}
        />
        <AbsoluteFill
          style={{
            paddingTop: SAFE_AREA.top,
            paddingBottom: SAFE_AREA.bottom,
            paddingLeft: SAFE_AREA.left,
            paddingRight: SAFE_AREA.right,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LyricLine variant="quiet" />
        </AbsoluteFill>
      </CameraRig>
    </AbsoluteFill>
  );
};
