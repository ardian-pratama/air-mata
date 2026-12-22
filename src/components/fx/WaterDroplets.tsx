import React, { useMemo } from 'react';
import { AbsoluteFill, random } from 'remotion';
import { H, W } from '../../config/timeline';
import { useSceneInfo } from '../../context/SceneStartContext';

export interface WaterDropletsProps {
  count?: number;
  seedPrefix?: string;
  sliding?: boolean;
  tint?: string;
}

/** Tetesan air kaca deterministik berbasis random(seed) Remotion. */
export const WaterDroplets: React.FC<WaterDropletsProps> = ({
  count = 28,
  seedPrefix = 'drop',
  sliding = false,
  tint = 'rgba(244,247,250,0.28)',
}) => {
  const { globalTime } = useSceneInfo();

  const drops = useMemo(() => {
    const arr: Array<{ x: number; y: number; r: number; speed: number; stretch: number; op: number }> = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: random(`${seedPrefix}-x-${i}`) * W,
        y: random(`${seedPrefix}-y-${i}`) * H,
        r: 5 + random(`${seedPrefix}-r-${i}`) * 18,
        speed: 18 + random(`${seedPrefix}-s-${i}`) * 58,
        stretch: 1 + random(`${seedPrefix}-st-${i}`) * 0.42,
        op: 0.22 + random(`${seedPrefix}-o-${i}`) * 0.56,
      });
    }
    return arr;
  }, [count, seedPrefix]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {drops.map((d, i) => {
        const dy = sliding ? ((d.y + globalTime * d.speed) % (H + 80)) - 40 : d.y;
        const sizeW = d.r * 2;
        const sizeH = d.r * 2 * (sliding ? d.stretch : 1.08);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: d.x - d.r,
              top: dy - d.r,
              width: sizeW,
              height: sizeH,
              borderRadius: '48% 52% 52% 48% / 56% 56% 44% 44%',
              background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,${(d.op * 0.85).toFixed(2)}) 0%, ${tint} 34%, rgba(13,27,46,0.28) 88%)`,
              boxShadow: 'inset 0 -3px 8px rgba(255,255,255,0.22), 0 6px 14px rgba(5,8,15,0.34)',
              border: '1px solid rgba(244,247,250,0.16)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
