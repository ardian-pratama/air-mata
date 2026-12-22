import { createContext, useContext } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENES, type SceneConfig } from '../config/timeline';
import { DEFAULT_PHOTO_DIM, EMPTY_PHOTOS, type LyricLineItem, type PhotoSlots } from '../config/media';

export interface SceneStartContextValue {
  readonly scene: SceneConfig;
  readonly sceneStart: number;
  readonly seqStart: number;
  readonly dur: number;
}

export interface SceneMetaContextValue {
  readonly lyrics: readonly LyricLineItem[];
  readonly photos: PhotoSlots;
  readonly photoDim: number;
}

export interface SceneInfoValue {
  readonly scene: SceneConfig;
  readonly sceneFrame: number;
  readonly dur: number;
  readonly globalFrame: number;
  readonly globalTime: number;
  readonly lyrics: readonly LyricLineItem[];
  readonly photos: PhotoSlots;
  readonly photoDim: number;
}

export const SceneStartContext = createContext<SceneStartContextValue>({
  scene: SCENES[0],
  sceneStart: 0,
  seqStart: 0,
  dur: SCENES[0].dur,
});

export const SceneMetaContext = createContext<SceneMetaContextValue>({
  lyrics: [],
  photos: EMPTY_PHOTOS,
  photoDim: DEFAULT_PHOTO_DIM,
});

export function useSceneStart(): SceneStartContextValue {
  return useContext(SceneStartContext);
}

/**
 * Menghitung frame global dan frame lokal scene (0 = awal resmi scene,
 * nilai negatif = preroll) langsung dari Remotion useCurrentFrame() + SceneStartContext.
 */
export function useSceneInfo(): SceneInfoValue {
  const seqLocalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startCtx = useContext(SceneStartContext);
  const metaCtx = useContext(SceneMetaContext);

  const globalFrame = startCtx.seqStart + seqLocalFrame;
  const sceneFrame = globalFrame - startCtx.sceneStart;
  const globalTime = globalFrame / fps;

  return {
    scene: startCtx.scene,
    sceneFrame,
    dur: startCtx.dur,
    globalFrame,
    globalTime,
    lyrics: metaCtx.lyrics,
    photos: metaCtx.photos,
    photoDim: metaCtx.photoDim,
  };
}
