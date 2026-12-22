import React from 'react';
import { AbsoluteFill, Easing, Img, spring, useVideoConfig } from 'remotion';
import { pulseWeighted } from '../data/audio';
import { FONT_STACKS, TOKENS } from '../design/tokens';
import { SPRING_SNAPPY, clampInterpolate } from '../design/motion';
import { useSceneInfo } from '../context/SceneStartContext';
import { CameraRig } from '../camera/CameraRig';
import { LyricLine } from '../components/LyricLine';
import { DynamicIsland, HomeIndicator, StatusBar } from '../components/ios';

/** S04 — Catatan (4.30–5.41 dtk | frame 258–325) */
export const S04_Catatan: React.FC = () => {
  const { fps } = useVideoConfig();
  const { sceneFrame, dur, globalTime, photos } = useSceneInfo();
  const beat = pulseWeighted(globalTime);
  const crashZoom = clampInterpolate(
    sceneFrame,
    [Math.round(dur * 0.7), dur],
    [1, 1.32],
    Easing.bezier(0.65, 0, 0.9, 0.35)
  );
  const photoTilt = clampInterpolate(sceneFrame, [0, dur], [-3.2, 1.8]);
  const photoEnter = spring({
    frame: sceneFrame - 3,
    fps,
    config: SPRING_SNAPPY,
    from: 0,
    to: 1,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.paper, overflow: 'hidden' }}>
      <CameraRig mode="handheld" scale={crashZoom} shake={beat * 1.4} pulseScale={0.008} pulseShake={0.9}>
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, #FFFFFF 0%, #F4F7FA 62%, #E8EEF5 100%)',
          }}
        />
        <StatusBar light={false} showTime={true} />
        <DynamicIsland />

        <div
          style={{
            position: 'absolute',
            top: 82,
            left: 0,
            right: 0,
            height: 74,
            padding: '0 64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: FONT_STACKS.ios,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#C99600' }}>
            <svg width="26" height="32" viewBox="0 0 24 30" fill="none">
              <path d="M16 5L6 15L16 25" stroke="#C99600" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontSize: 30, fontWeight: 600 }}>Catatan</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M12 16V4M12 4L7.5 8.5M12 4L16.5 8.5" stroke="#C99600" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5 13V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V13" stroke="#C99600" strokeWidth="2.3" strokeLinecap="round" />
            </svg>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9.5" stroke="#C99600" strokeWidth="2.2" />
              <circle cx="8" cy="12" r="1.4" fill="#C99600" />
              <circle cx="12" cy="12" r="1.4" fill="#C99600" />
              <circle cx="16" cy="12" r="1.4" fill="#C99600" />
            </svg>
            <span style={{ fontSize: 30, fontWeight: 700, color: '#C99600' }}>Selesai</span>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 166,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: FONT_STACKS.ios,
            fontSize: 24,
            fontWeight: 500,
            color: 'rgba(13,27,46,0.44)',
          }}
        >
          21 Des · 22:14
        </div>

        <div
          style={{
            position: 'absolute',
            top: 220,
            bottom: 140,
            left: 160,
            right: 160,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 64,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <LyricLine variant="notes" />
          </div>
          {photos.notes && (
            <div
              style={{
                width: 470,
                height: 470,
                flexShrink: 0,
                padding: 16,
                borderRadius: 30,
                backgroundColor: '#FFFFFF',
                boxShadow: '0 28px 72px rgba(13,27,46,0.24), 0 0 0 1px rgba(13,27,46,0.08)',
                transform: `translate3d(0, ${clampInterpolate(photoEnter, [0, 1], [44, 0]).toFixed(1)}px, 0) rotate(${photoTilt.toFixed(2)}deg) scale(${clampInterpolate(photoEnter, [0, 1], [0.92, 1]).toFixed(3)})`,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ width: '100%', height: '100%', borderRadius: 20, overflow: 'hidden', position: 'relative' }}>
                <Img src={photos.notes} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 42,
            height: 78,
            padding: '0 220px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(13,27,46,0.08)',
            backgroundColor: 'rgba(244,247,250,0.88)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
            <circle cx="6.5" cy="7" r="2.2" stroke="#C99600" strokeWidth="2" />
            <path d="M11 7H20" stroke="#C99600" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="6.5" cy="12" r="2.2" stroke="#C99600" strokeWidth="2" />
            <path d="M11 12H20" stroke="#C99600" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="6.5" cy="17" r="2.2" stroke="#C99600" strokeWidth="2" />
            <path d="M11 17H20" stroke="#C99600" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
            <path d="M4 8.5C4 7.4 4.9 6.5 6 6.5H8.5L10 4.5H14L15.5 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z" stroke="#C99600" strokeWidth="2" />
            <circle cx="12" cy="13" r="3" stroke="#C99600" strokeWidth="2" />
          </svg>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
            <path d="M16.5 3.5L20.5 7.5L8.5 19.5L4 20.5L5 16L16.5 3.5Z" stroke="#C99600" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="5" width="16" height="15" rx="3" stroke="#C99600" strokeWidth="2" />
            <path d="M13 11L19.5 4.5" stroke="#C99600" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>

        <HomeIndicator light={false} />
      </CameraRig>
    </AbsoluteFill>
  );
};
