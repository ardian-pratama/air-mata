import React from 'react';
import { AbsoluteFill, Img, random } from 'remotion';
import { pulseWeighted } from '../data/audio';
import { SAFE_AREA, TOKENS } from '../design/tokens';
import { EASE_EXPO_OUT, clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, HomeIndicator, StatusBar } from '../components/ios';
import { WaterDroplets } from '../components/fx';

/** S14 — App Switcher (15.41–16.52 dtk | frame 925–991) */
export const S14_AppSwitcher: React.FC = () => {
  const { sceneFrame, dur, globalTime, photos } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const p = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / dur)) : 0;

  const panX = clampInterpolate(p, [0, 1], [480, -200], EASE_EXPO_OUT);
  const rotY = clampInterpolate(p, [0, 1], [-12, 4]);

  const cards: Array<{
    id: string;
    iconBg: string;
    bg: string;
    kind: 'notes' | 'player' | 'hero' | 'memo';
    photo: string | null;
  }> = [
    { id: 'c0', iconBg: '#C99600', bg: 'linear-gradient(180deg, #FBFBFD 0%, #E7ECF3 100%)', kind: 'notes', photo: photos.notes },
    { id: 'c1', iconBg: TOKENS.iosBlue, bg: 'linear-gradient(160deg, #173F6E 0%, #091322 100%)', kind: 'player', photo: photos.album },
    {
      id: 'c2',
      iconBg: TOKENS.tide,
      bg: 'radial-gradient(ellipse at 50% 35%, #1F456D 0%, #060D18 100%)',
      kind: 'hero',
      photo: photos.wallpaper || photos.water || photos.camera,
    },
    {
      id: 'c3',
      iconBg: '#3A4A64',
      bg: 'linear-gradient(180deg, #0D2036 0%, #050911 100%)',
      kind: 'memo',
      photo: photos.camera || photos.water || photos.album,
    },
  ];

  const cardW = 900;
  const cardH = 540;
  const spacing = 800;

  return (
    <AbsoluteFill style={{ backgroundColor: '#05080F', overflow: 'hidden' }}>
      <CameraRig mode="still" still={true} rotateY={rotY} scale={1.04 + beat * 0.015}>
        <AbsoluteFill
          style={{
            background: 'radial-gradient(ellipse 90% 60% at 50% 50%, rgba(47,93,138,0.42) 0%, #09111F 54%, #03060C 100%)',
          }}
        />
        <WaterDroplets count={16} seedPrefix="s14-w" sliding={false} tint="rgba(169,199,224,0.12)" />

        <AbsoluteFill style={{ perspective: 1800, alignItems: 'center', justifyContent: 'center' }}>
          {cards.map((card, i) => {
            const centerRel = (i - 2) * spacing + panX + 200;
            const normDist = Math.abs(centerRel) / spacing;
            const sc = Math.max(0.76, 1 - normDist * 0.14);
            const zShift = -normDist * 140;
            const op = Math.max(0.32, 1 - normDist * 0.34);

            return (
              <div
                key={card.id}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: cardW,
                  height: cardH,
                  marginLeft: -cardW / 2,
                  marginTop: -cardH / 2 + 24,
                  transform: `translate3d(${centerRel.toFixed(1)}px, 0, ${zShift.toFixed(1)}px) scale(${sc.toFixed(3)})`,
                  opacity: op,
                  zIndex: Math.round(100 - normDist * 20),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14, marginLeft: 10 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 13,
                      backgroundColor: card.iconBg,
                      boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div style={{ width: 20, height: 20, borderRadius: 6, backgroundColor: 'rgba(244,247,250,0.82)' }} />
                  </div>
                  <div style={{ width: 140, height: 15, borderRadius: 99, backgroundColor: 'rgba(244,247,250,0.28)' }} />
                </div>

                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    borderRadius: 40,
                    background: card.bg,
                    border: '2px solid rgba(244,247,250,0.22)',
                    boxShadow: '0 40px 100px rgba(0,0,0,0.72)',
                    overflow: 'hidden',
                    padding: 44,
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {card.photo && (
                    <>
                      <Img
                        src={card.photo}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          filter: card.kind === 'notes' ? 'opacity(0.28)' : 'blur(2px) brightness(0.62)',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background:
                            card.kind === 'notes' ? 'rgba(244,247,250,0.58)' : 'rgba(5,8,15,0.42)',
                        }}
                      />
                    </>
                  )}
                  <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    {card.kind === 'notes' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 28, marginTop: 40 }}>
                        <div style={{ width: '78%', height: 22, borderRadius: 99, backgroundColor: 'rgba(13,27,46,0.24)' }} />
                        <div style={{ width: '92%', height: 18, borderRadius: 99, backgroundColor: 'rgba(13,27,46,0.16)' }} />
                        <div style={{ width: '64%', height: 18, borderRadius: 99, backgroundColor: 'rgba(255,214,10,0.72)' }} />
                      </div>
                    )}
                    {card.kind === 'player' && (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 42 }}>
                        <div
                          style={{
                            width: 180,
                            height: 180,
                            borderRadius: 32,
                            overflow: 'hidden',
                            background: `linear-gradient(145deg, ${TOKENS.iosBlue}, ${TOKENS.navy})`,
                            flexShrink: 0,
                            boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
                          }}
                        >
                          {card.photo && (
                            <Img src={card.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          )}
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
                          <div style={{ width: '70%', height: 20, borderRadius: 99, backgroundColor: 'rgba(244,247,250,0.34)' }} />
                          <div style={{ width: '100%', height: 10, borderRadius: 99, backgroundColor: 'rgba(244,247,250,0.25)' }}>
                            <div style={{ width: '58%', height: '100%', borderRadius: 99, backgroundColor: TOKENS.paper }} />
                          </div>
                        </div>
                      </div>
                    )}
                    {card.kind === 'hero' && (
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
                        <div
                          style={{
                            width: 120,
                            height: 120,
                            borderRadius: '50%',
                            border: '3px solid rgba(169,199,224,0.65)',
                            background: 'radial-gradient(circle, rgba(169,199,224,0.3) 0%, transparent 70%)',
                          }}
                        />
                        <div style={{ width: '58%', height: 18, borderRadius: 99, backgroundColor: 'rgba(244,247,250,0.32)' }} />
                      </div>
                    )}
                    {card.kind === 'memo' && (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                        {Array.from({ length: 28 }).map((_, bi) => (
                          <div
                            key={bi}
                            style={{
                              width: 7,
                              height: 36 + Math.round(random(`s14-mb-${bi}`) * 150),
                              borderRadius: 99,
                              backgroundColor: bi < 14 ? '#FF453A' : 'rgba(244,247,250,0.5)',
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </AbsoluteFill>

        <AbsoluteFill
          style={{
            paddingTop: SAFE_AREA.top,
            paddingBottom: SAFE_AREA.bottom,
            paddingLeft: SAFE_AREA.left,
            paddingRight: SAFE_AREA.right,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 140,
            pointerEvents: 'none',
          }}
        >
          <LyricLine variant="switcher" />
        </AbsoluteFill>
      </CameraRig>

      <StatusBar light={true} showTime={true} />
      <DynamicIsland />
      <HomeIndicator light={true} />
    </AbsoluteFill>
  );
};
