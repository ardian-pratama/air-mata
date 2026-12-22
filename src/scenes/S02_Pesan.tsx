import React from 'react';
import { AbsoluteFill, Img, spring, useVideoConfig } from 'remotion';
import { pulseWeighted } from '../data/audio';
import { TOKENS } from '../design/tokens';
import { EASE_EXPO_OUT, SPRING_SNAPPY, clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { getActiveLyricState, parseLyricTokens } from '../components/lyricsUtils';
import { DynamicIsland, HomeIndicator, IosKeyboard, StatusBar } from '../components/ios';

/** S02 — Pesan (2.08–3.19 dtk | frame 125–191) */
export const S02_Pesan: React.FC = () => {
  const { fps } = useVideoConfig();
  const { sceneFrame, dur, globalTime, lyrics, photos } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const active = getActiveLyricState(lyrics, globalTime);
  const plain = active.activeLine
    ? parseLyricTokens(active.activeLine.text || '').map((t) => t.word).join(' ')
    : '';

  const typeEnd = Math.max(12, Math.round(dur * 0.56));
  const sendFrame = Math.round(dur * 0.58);
  const isSent = sceneFrame >= sendFrame;
  const charIdx = Math.max(
    0,
    Math.min(plain.length - 1, Math.floor(clampInterpolate(sceneFrame, [0, typeEnd], [0, plain.length])))
  );
  const activeKey = !isSent && plain.length > 0 && sceneFrame < typeEnd ? plain[charIdx] : '';

  const sendFlash = clampInterpolate(sceneFrame, [sendFrame - 3, sendFrame, sendFrame + 8], [0, 1, 0]);
  const bubbleSpring = spring({
    frame: sceneFrame - sendFrame,
    fps,
    config: SPRING_SNAPPY,
    from: 0,
    to: 1,
  });
  const bubbleY = clampInterpolate(bubbleSpring, [0, 1], [68, 0]);
  const bubbleScale = clampInterpolate(bubbleSpring, [0, 1], [0.76, 1]);
  const snapZoom = clampInterpolate(sceneFrame, [sendFrame - 2, sendFrame + 5, dur], [1, 1.07, 1.09], EASE_EXPO_OUT);
  const rotX = clampInterpolate(sceneFrame, [0, 22], [14, 0], EASE_EXPO_OUT);
  const photoPop = spring({
    frame: sceneFrame - 4,
    fps,
    config: SPRING_SNAPPY,
    from: 0,
    to: 1,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#070C16', overflow: 'hidden' }}>
      <CameraRig mode="still" still={true} rotateX={rotX} scale={snapZoom} shake={beat * 2.2}>
        <AbsoluteFill
          style={{
            background: 'radial-gradient(ellipse 80% 70% at 50% 20%, rgba(13,27,46,0.92) 0%, #070C16 64%, #03060C 100%)',
          }}
        />
        <StatusBar light={true} showTime={true} />
        <DynamicIsland />

        <div
          style={{
            position: 'absolute',
            top: 82,
            left: 0,
            right: 0,
            height: 86,
            padding: '0 64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'rgba(13,22,38,0.82)',
            backdropFilter: 'blur(26px)',
            WebkitBackdropFilter: 'blur(26px)',
            borderBottom: '1px solid rgba(244,247,250,0.1)',
            boxSizing: 'border-box',
          }}
        >
          <svg width="30" height="36" viewBox="0 0 24 30" fill="none">
            <path d="M16 4L6 15L16 26" stroke={TOKENS.iosBlue} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                overflow: 'hidden',
                background: `linear-gradient(145deg, ${TOKENS.tide} 0%, ${TOKENS.navy} 100%)`,
                border: '1px solid rgba(244,247,250,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {photos.messages ? (
                <Img src={photos.messages} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8.5" r="4" fill="rgba(244,247,250,0.86)" />
                  <path d="M5 19.5C5.8 15.8 8.6 13.8 12 13.8C15.4 13.8 18.2 15.8 19 19.5" fill="rgba(244,247,250,0.86)" />
                </svg>
              )}
            </div>
            <div style={{ width: 136, height: 10, borderRadius: 99, backgroundColor: 'rgba(244,247,250,0.28)' }} />
          </div>
          <svg width="38" height="28" viewBox="0 0 32 24" fill="none">
            <rect x="2" y="3" width="20" height="18" rx="4" stroke={TOKENS.iosBlue} strokeWidth="2.6" />
            <path d="M22 9L30 4.5V19.5L22 15V9Z" stroke={TOKENS.iosBlue} strokeWidth="2.6" strokeLinejoin="round" />
          </svg>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 182,
            bottom: 468,
            left: 160,
            right: 160,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            gap: 18,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              alignSelf: 'flex-start',
              width: 420,
              height: 54,
              borderRadius: '28px 28px 28px 8px',
              backgroundColor: 'rgba(38,48,66,0.68)',
              padding: '16px 24px',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <div style={{ width: '78%', height: 12, borderRadius: 99, backgroundColor: 'rgba(169,199,224,0.22)' }} />
          </div>

          {photos.messages ? (
            <div
              style={{
                alignSelf: 'flex-end',
                width: 340,
                height: 204,
                borderRadius: 28,
                overflow: 'hidden',
                border: '2px solid rgba(244,247,250,0.24)',
                boxShadow: '0 18px 42px rgba(5,8,15,0.58)',
                transform: `translate3d(0, ${clampInterpolate(photoPop, [0, 1], [34, 0]).toFixed(1)}px, 0) scale(${clampInterpolate(photoPop, [0, 1], [0.9, 1]).toFixed(3)})`,
                transformOrigin: 'right bottom',
                flexShrink: 0,
              }}
            >
              <Img src={photos.messages} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ) : (
            <div
              style={{
                alignSelf: 'flex-end',
                width: 520,
                height: 58,
                borderRadius: '28px 28px 8px 28px',
                backgroundColor: 'rgba(10,132,255,0.28)',
                padding: '16px 24px',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div style={{ width: '82%', height: 12, borderRadius: 99, backgroundColor: 'rgba(244,247,250,0.28)' }} />
            </div>
          )}

          {isSent && (
            <div
              style={{
                alignSelf: 'flex-end',
                maxWidth: 1260,
                borderRadius: '40px 40px 10px 40px',
                background: `linear-gradient(155deg, #2594FF 0%, ${TOKENS.iosBlue} 65%, #0066D6 100%)`,
                padding: '22px 36px',
                boxShadow: '0 18px 46px rgba(10,132,255,0.38), inset 0 1px 0 rgba(255,255,255,0.35)',
                transform: `translate3d(0, ${bubbleY.toFixed(1)}px, 0) scale(${bubbleScale.toFixed(3)})`,
                transformOrigin: 'right bottom',
              }}
            >
              <LyricLine variant="messagesBubble" />
            </div>
          )}
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 364,
            height: 88,
            padding: '10px 64px',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            backgroundColor: 'rgba(10,16,28,0.92)',
            borderTop: '1px solid rgba(244,247,250,0.08)',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: 'rgba(244,247,250,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V19M5 12H19" stroke={TOKENS.mist} strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          </div>

          <div
            style={{
              flex: 1,
              height: 62,
              borderRadius: 34,
              border: '2px solid rgba(169,199,224,0.28)',
              backgroundColor: 'rgba(5,8,15,0.68)',
              padding: '0 14px 0 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
              {!isSent ? (
                <LyricLine variant="messagesInput" />
              ) : (
                <div style={{ width: 2, height: 34, backgroundColor: 'rgba(10,132,255,0.55)', borderRadius: 2 }} />
              )}
            </div>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                backgroundColor: isSent ? 'rgba(10,132,255,0.42)' : TOKENS.iosBlue,
                transform: `scale(${(1 + sendFlash * 0.2).toFixed(3)})`,
                boxShadow: sendFlash > 0.1 ? `0 0 ${Math.round(sendFlash * 36)}px rgba(10,132,255,0.9)` : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 19V5M12 5L6 11M12 5L18 11" stroke={TOKENS.paper} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>

        <IosKeyboard activeKey={activeKey} sendHighlight={sendFlash} />
        <HomeIndicator light={true} />
      </CameraRig>
    </AbsoluteFill>
  );
};
