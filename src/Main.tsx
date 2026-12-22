import React, { useEffect, useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  random,
  staticFile,
  useCurrentFrame
} from 'remotion';
import defaultLyricsData from './data/lyrics.json';
import {
  DEFAULT_PHOTO_DIM,
  resolvePhotos,
  type LyricLineItem,
  type MainProps,
  type PhotoSlots
} from './config/media';
import {
  H,
  SCENES,
  TOTAL_FRAMES,
  TRANSITION_HALF,
  W,
  type SceneConfig
} from './config/timeline';
import { loadProjectFonts } from './design/fonts';
import { SAFE_AREA } from './design/tokens';
import { clampInterpolate } from './design/motion';
import {
  SceneMetaContext,
  SceneStartContext
} from './context/SceneStartContext';
import { Transition, getSceneZIndex } from './transitions/Transition';
import { FilmGrainAndVignette } from './components/fx';
import { SCENE_COMPONENTS } from './scenes';

interface SceneWrapperProps {
  scene: SceneConfig;
  seqStart: number;
  lyrics: readonly LyricLineItem[];
  photos: PhotoSlots;
  photoDim: number;
}

const SceneWrapper: React.FC<SceneWrapperProps> = ({
  scene,
  seqStart,
  lyrics,
  photos,
  photoDim
}) => {
  const seqLocalFrame = useCurrentFrame();
  const globalFrame = seqStart + seqLocalFrame;
  const sceneFrame = globalFrame - scene.start;
  const Component = SCENE_COMPONENTS[scene.id];

  const startCtxValue = useMemo(
    () => ({
      scene,
      sceneStart: scene.start,
      seqStart,
      dur: scene.dur
    }),
    [scene, seqStart]
  );

  const metaCtxValue = useMemo(
    () => ({
      lyrics,
      photos,
      photoDim
    }),
    [lyrics, photos, photoDim]
  );

  return (
    <SceneStartContext.Provider value={startCtxValue}>
      <SceneMetaContext.Provider value={metaCtxValue}>
        <Transition
          typeIn={scene.typeIn}
          typeOut={scene.typeOut}
          sceneFrame={sceneFrame}
          dur={scene.dur}
          globalFrame={globalFrame}
          boundaryIn={scene.start}
          boundaryOut={scene.end}
        >
          <Component />
        </Transition>
      </SceneMetaContext.Provider>
    </SceneStartContext.Provider>
  );
};

export const Main: React.FC<MainProps> = ({
  lyrics,
  photos,
  photoDim = DEFAULT_PHOTO_DIM,
  showSafeArea = false
}) => {
  const globalFrame = useCurrentFrame();

  useEffect(() => {
    loadProjectFonts();
  }, []);

  const activeLyrics = lyrics ?? defaultLyricsData.lines;
  const resolvedPhotos = useMemo(() => {
    const source = resolvePhotos(photos);

    const resolvePhoto = (path: string | null): string | null => {
      if (!path) return null;

      // Pertahankan URL eksternal
      if (/^https?:\/\//i.test(path)) {
        return path;
      }

      // Aset lokal harus diambil dari folder public
      const cleanPath = path.replace(/^\/+/, '').replace(/^public\//, '');

      return staticFile(cleanPath);
    };

    return {
      wallpaper: resolvePhoto(source.wallpaper),
      messages: resolvePhoto(source.messages),
      notes: resolvePhoto(source.notes),
      water: resolvePhoto(source.water),
      album: resolvePhoto(source.album),
      camera: resolvePhoto(source.camera),
      gallery: source.gallery
        .map(path => resolvePhoto(path))
        .filter((path): path is string => path !== null)
    };
  }, [photos]);

  const shutterBoundary = SCENES[8].end; // S09 -> S10 (frame 658)
  const glitchBoundary = SCENES[11].end; // S12 -> S13 (frame 858)
  const hitFlashBoundary = SCENES[14].end; // S15 -> S16 (frame 1058, 17.64 dtk)

  const isShutterBlack =
    globalFrame >= shutterBoundary - 1 && globalFrame <= shutterBoundary + 1;
  const isGlitchFrame =
    globalFrame >= glitchBoundary - 3 && globalFrame <= glitchBoundary + 2;
  const hitFlashDist = globalFrame - hitFlashBoundary;
  const hitFlashOp =
    hitFlashDist >= -1 && hitFlashDist <= 10
      ? clampInterpolate(hitFlashDist, [-1, 0, 10], [0, 0.96, 0])
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000', overflow: 'hidden' }}>
      {/* Audio dipasang satu kali sesuai ARCHITECTURE.md */}
      <Audio src={staticFile('audio/air-mata.mp3')} />

      {SCENES.map(scene => {
        const seqStart = Math.max(0, scene.start - TRANSITION_HALF);
        const seqEnd = Math.min(
          TOTAL_FRAMES,
          scene.end + (scene.typeOut === 'FADE' ? 0 : TRANSITION_HALF)
        );
        const seqDur = seqEnd - seqStart;
        const zIndex = getSceneZIndex(scene, globalFrame);

        return (
          <div
            key={scene.id}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex,
              pointerEvents: 'none'
            }}
          >
            <Sequence
              from={seqStart}
              durationInFrames={seqDur}
            >
              <SceneWrapper
                scene={scene}
                seqStart={seqStart}
                lyrics={activeLyrics}
                photos={resolvedPhotos}
                photoDim={photoDim}
              />
            </Sequence>
          </div>
        );
      })}

      {/* SHUTTER: 3 frame hitam pekat di batas S09→S10 (frame 658) */}
      {isShutterBlack && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            zIndex: 70,
            pointerEvents: 'none'
          }}
        />
      )}

      {/* GLITCH: 6 frame slice RGB & scanline jitter di batas S12→S13 (frame 858) */}
      {isGlitchFrame && (
        <AbsoluteFill
          style={{ zIndex: 72, pointerEvents: 'none', overflow: 'hidden' }}
        >
          {Array.from({ length: 10 }).map((_, i) => {
            const y = (i / 10) * H;
            const h = H / 10;
            const shift = (random(`gl-x-${globalFrame}-${i}`) - 0.5) * 260;
            const color =
              i % 3 === 0
                ? 'rgba(255,59,48,0.42)'
                : i % 3 === 1
                  ? 'rgba(10,132,255,0.42)'
                  : 'rgba(244,247,250,0.28)';
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: shift,
                  top: y,
                  width: W + 240,
                  height: h - 4,
                  backgroundColor: color,
                  mixBlendMode: 'screen'
                }}
              />
            );
          })}
          <AbsoluteFill
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0px, rgba(0,0,0,0.35) 3px, rgba(255,255,255,0.06) 4px, rgba(255,255,255,0.06) 6px)'
            }}
          />
        </AbsoluteFill>
      )}

      {/* HIT_FLASH: kilatan kuat di 17.64 dtk (batas S15→S16, frame 1058) */}
      {hitFlashOp > 0.02 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #A9C7E0 65%, rgba(10,132,255,0.4) 100%)',
            opacity: hitFlashOp,
            zIndex: 74,
            pointerEvents: 'none'
          }}
        />
      )}

      <FilmGrainAndVignette />

      {showSafeArea && (
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 95 }}>
          <div
            style={{
              position: 'absolute',
              top: SAFE_AREA.top,
              bottom: SAFE_AREA.bottom,
              left: SAFE_AREA.left,
              right: SAFE_AREA.right,
              border: '3px dashed rgba(255,180,92,0.85)',
              backgroundColor: 'rgba(255,180,92,0.06)'
            }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
