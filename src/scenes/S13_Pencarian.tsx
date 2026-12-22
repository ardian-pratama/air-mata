import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pulseWeighted } from '../data/audio';
import { FONT_STACKS, SAFE_AREA, TOKENS } from '../design/tokens';
import { clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { getActiveLyricState, parseLyricTokens } from '../components/lyricsUtils';
import { DynamicIsland, HomeIndicator, IosKeyboard, StatusBar } from '../components/ios';
import { WaterDroplets } from '../components/fx';

/** S13 — Pencarian (14.30–15.41 dtk | frame 858–925) */
export const S13_Pencarian: React.FC = () => {
  const { sceneFrame, dur, globalTime, lyrics } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const active = getActiveLyricState(lyrics, globalTime);
  const plain = active.activeLine
    ? parseLyricTokens(active.activeLine.text || '').map((t) => t.word).join(' ')
    : '';
  const typeEnd = Math.max(12, Math.round(dur * 0.72));
  const charIdx = Math.max(
    0,
    Math.min(plain.length - 1, Math.floor(clampInterpolate(sceneFrame, [0, typeEnd], [0, plain.length])))
  );
  const activeKey = plain.length > 0 && sceneFrame < typeEnd ? plain[charIdx] : '';

  return (
    <AbsoluteFill style={{ backgroundColor: '#050912', overflow: 'hidden' }}>
      <CameraRig mode="push" shake={beat * 1.8} originX="50%" originY="44%">
        <AbsoluteFill
          style={{
            background: 'radial-gradient(ellipse 85% 65% at 50% 34%, rgba(47,93,138,0.52) 0%, #0D1B2E 56%, #05080F 100%)',
          }}
        />
        <WaterDroplets count={20} seedPrefix="s13-w" sliding={false} tint="rgba(169,199,224,0.16)" />

        <StatusBar light={true} showTime={true} />
        <DynamicIsland />

        <div
          style={{
            position: 'absolute',
            top: 108,
            left: SAFE_AREA.left,
            right: SAFE_AREA.right,
            height: 290,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LyricLine variant="searchEcho" />
        </div>

        <div
          style={{
            position: 'absolute',
            top: 422,
            left: 260,
            right: 260,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 82,
              borderRadius: 28,
              backgroundColor: 'rgba(22,34,54,0.88)',
              backdropFilter: 'blur(32px)',
              WebkitBackdropFilter: 'blur(32px)',
              border: '2px solid rgba(169,199,224,0.34)',
              boxShadow: '0 22px 54px rgba(5,8,15,0.64), inset 0 1px 0 rgba(255,255,255,0.22)',
              padding: '0 26px',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
              <circle cx="11" cy="11" r="6.8" stroke={TOKENS.mist} strokeWidth="2.4" />
              <path d="M16.2 16.2L20.5 20.5" stroke={TOKENS.mist} strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
              <LyricLine variant="searchInput" />
            </div>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: 'rgba(169,199,224,0.24)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M7 7L17 17M17 7L7 17" stroke={TOKENS.paper} strokeWidth="2.6" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          <span
            style={{
              fontFamily: FONT_STACKS.ios,
              fontSize: 32,
              fontWeight: 500,
              color: TOKENS.iosBlue,
              flexShrink: 0,
            }}
          >
            Batal
          </span>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 528,
            left: 260,
            right: 260,
            borderRadius: 28,
            backgroundColor: 'rgba(16,26,44,0.72)',
            backdropFilter: 'blur(26px)',
            WebkitBackdropFilter: 'blur(26px)',
            border: '1px solid rgba(244,247,250,0.12)',
            padding: '18px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {[0.64, 0.46].map((wRatio, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: 'rgba(169,199,224,0.14)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="6" stroke="rgba(169,199,224,0.55)" strokeWidth="2" />
                  <path d="M16 16L19.5 19.5" stroke="rgba(169,199,224,0.55)" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <div
                style={{
                  width: `${Math.round(wRatio * 100)}%`,
                  height: 16,
                  borderRadius: 99,
                  backgroundColor: 'rgba(244,247,250,0.2)',
                }}
              />
            </div>
          ))}
        </div>
      </CameraRig>

      <IosKeyboard activeKey={activeKey} sendHighlight={0} />
      <HomeIndicator light={true} />
    </AbsoluteFill>
  );
};
