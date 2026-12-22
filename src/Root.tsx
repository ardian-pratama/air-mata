import React, { useEffect, useMemo } from 'react';
import { AbsoluteFill, Composition, useCurrentFrame } from 'remotion';
import defaultLyricsData from './data/lyrics.json';
import {
  DEFAULT_PHOTO_DIM,
  EMPTY_PHOTOS,
  resolvePhotos,
  type StandaloneSceneProps,
} from './config/media';
import { FPS, H, SCENES, TOTAL_FRAMES, W, type SceneConfig } from './config/timeline';
import { loadProjectFonts } from './design/fonts';
import { SceneMetaContext, SceneStartContext } from './context/SceneStartContext';
import { FilmGrainAndVignette } from './components/fx';
import { SCENE_COMPONENTS } from './scenes';
import { Main } from './Main';

function createStandaloneSceneComponent(scene: SceneConfig): React.FC<StandaloneSceneProps> {
  const Component = SCENE_COMPONENTS[scene.id];
  const StandaloneScene: React.FC<StandaloneSceneProps> = ({
    lyrics,
    photos,
    photoDim = DEFAULT_PHOTO_DIM,
  }) => {
    const localFrame = useCurrentFrame();

    useEffect(() => {
      loadProjectFonts();
    }, []);

    const startCtxValue = useMemo(
      () => ({
        scene,
        sceneStart: scene.start,
        seqStart: scene.start,
        dur: scene.dur,
      }),
      []
    );

    const metaCtxValue = useMemo(
      () => ({
        lyrics: lyrics ?? defaultLyricsData.lines,
        photos: resolvePhotos(photos),
        photoDim,
      }),
      [lyrics, photos, photoDim]
    );

    return (
      <SceneStartContext.Provider value={startCtxValue}>
        <SceneMetaContext.Provider value={metaCtxValue}>
          <AbsoluteFill style={{ backgroundColor: '#000000', overflow: 'hidden' }}>
            <Component />
            <FilmGrainAndVignette globalFrameOverride={scene.start + localFrame} />
          </AbsoluteFill>
        </SceneMetaContext.Provider>
      </SceneStartContext.Provider>
    );
  };
  return StandaloneScene;
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={Main}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{
          lyrics: defaultLyricsData.lines,
          photos: EMPTY_PHOTOS,
          photoDim: DEFAULT_PHOTO_DIM,
          showSafeArea: false,
        }}
      />

      {SCENES.map((scene) => {
        const StandaloneComponent = createStandaloneSceneComponent(scene);
        return (
          <Composition
            key={scene.id}
            id={scene.id}
            component={StandaloneComponent}
            durationInFrames={scene.dur}
            fps={FPS}
            width={W}
            height={H}
            defaultProps={{
              lyrics: defaultLyricsData.lines,
              photos: EMPTY_PHOTOS,
              photoDim: DEFAULT_PHOTO_DIM,
            }}
          />
        );
      })}
    </>
  );
};
