export type LyricLineItem = {
  start: number;
  end: number;
  text: string;
};

export type LyricsFile = {
  lines: LyricLineItem[];
};

export type PhotoSlots = {
  wallpaper: string | null;
  messages: string | null;
  notes: string | null;
  water: string | null;
  album: string | null;
  camera: string | null;
  gallery: string[];
};

export type MainProps = {
  lyrics?: LyricLineItem[];
  photos?: Partial<PhotoSlots>;
  photoDim?: number;
  showSafeArea?: boolean;
};

export type StandaloneSceneProps = {
  lyrics?: LyricLineItem[];
  photos?: Partial<PhotoSlots>;
  photoDim?: number;
};

export const DEFAULT_PHOTO_DIM = 0.42;

export const EMPTY_PHOTOS: PhotoSlots = {
  wallpaper: 'photos/wallpaper.jpg',
  messages: 'photos/messages.jpg',
  notes: 'photos/notes.jpg',
  water: 'photos/water.jpg',
  album: 'photos/album.jpg',
  camera: 'photos/camera.jpg',
  gallery: [
    'photos/gallery-01.jpg',
    'photos/gallery-02.jpg',
    'photos/gallery-03.jpg',
    'photos/gallery-04.jpg',
    'photos/gallery-05.jpg',
    'photos/gallery-06.jpg',
    'photos/gallery-07.jpg'
  ]
};

export function resolvePhotos(partial?: Partial<PhotoSlots>): PhotoSlots {
  if (!partial) return EMPTY_PHOTOS;

  return {
    wallpaper:
      partial.wallpaper !== undefined
        ? partial.wallpaper
        : EMPTY_PHOTOS.wallpaper,

    messages:
      partial.messages !== undefined ? partial.messages : EMPTY_PHOTOS.messages,

    notes: partial.notes !== undefined ? partial.notes : EMPTY_PHOTOS.notes,

    water: partial.water !== undefined ? partial.water : EMPTY_PHOTOS.water,

    album: partial.album !== undefined ? partial.album : EMPTY_PHOTOS.album,

    camera: partial.camera !== undefined ? partial.camera : EMPTY_PHOTOS.camera,

    gallery:
      partial.gallery !== undefined ? partial.gallery : EMPTY_PHOTOS.gallery
  };
}

/** Kumpulan foto untuk grid S10_Galeri (memakai pool gallery, fallback ke foto slot terisi). */
export function getGalleryPhotoPool(photos: PhotoSlots): string[] {
  if (photos.gallery.length > 0) {
    return photos.gallery;
  }
  return [
    photos.wallpaper,
    photos.messages,
    photos.notes,
    photos.water,
    photos.album,
    photos.camera
  ].filter((item): item is string => Boolean(item));
}
