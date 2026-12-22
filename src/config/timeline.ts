export type SceneId =
  | 'S01' | 'S02' | 'S03' | 'S04'
  | 'S05' | 'S06' | 'S07' | 'S08'
  | 'S09' | 'S10' | 'S11' | 'S12'
  | 'S13' | 'S14' | 'S15' | 'S16';

export type TransitionType =
  | 'ZOOM_THROUGH'
  | 'WHIP_LEFT'
  | 'SLICE'
  | 'CARET_ZOOM'
  | 'RIPPLE'
  | 'SHEET_DOWN'
  | 'LIGHTNING'
  | 'SPIN'
  | 'SHUTTER'
  | 'TILE_DIVE'
  | 'WAVE_WIPE'
  | 'GLITCH'
  | 'KEYBOARD_PUSH'
  | 'CARD_DIVE'
  | 'HIT_FLASH'
  | 'FADE';

export interface SceneConfig {
  readonly id: SceneId;
  readonly label: string;
  readonly secStart: number;
  readonly secEnd: number;
  readonly start: number;
  readonly end: number;
  readonly dur: number;
  readonly typeIn: TransitionType | null;
  readonly typeOut: TransitionType | null;
}

export const FPS = 60;
// Mempertahankan rasio 16:9 dari AirMataPreview.jsx (bila butuh 9:16 ubah W/H & tata letak).
export const W = 1920;
export const H = 1080;
export const TOTAL_FRAMES = 1226;
export const TOTAL_SECONDS = 20.43;
export const TRANSITION_FRAMES = 14;
export const TRANSITION_HALF = 7;

export const SCENES: readonly SceneConfig[] = [
  { id: 'S01', label: 'Lockscreen', secStart: 0.0, secEnd: 2.08, start: 0, end: 125, dur: 125, typeIn: null, typeOut: 'ZOOM_THROUGH' },
  { id: 'S02', label: 'Pesan', secStart: 2.08, secEnd: 3.19, start: 125, end: 191, dur: 66, typeIn: 'ZOOM_THROUGH', typeOut: 'WHIP_LEFT' },
  { id: 'S03', label: 'Tumpuk', secStart: 3.19, secEnd: 4.3, start: 191, end: 258, dur: 67, typeIn: 'WHIP_LEFT', typeOut: 'SLICE' },
  { id: 'S04', label: 'Catatan', secStart: 4.3, secEnd: 5.41, start: 258, end: 325, dur: 67, typeIn: 'SLICE', typeOut: 'CARET_ZOOM' },
  { id: 'S05', label: 'Lensa Air', secStart: 5.41, secEnd: 6.52, start: 325, end: 391, dur: 66, typeIn: 'CARET_ZOOM', typeOut: 'RIPPLE' },
  { id: 'S06', label: 'Pemutar', secStart: 6.52, secEnd: 7.64, start: 391, end: 458, dur: 67, typeIn: 'RIPPLE', typeOut: 'SHEET_DOWN' },
  { id: 'S07', label: 'Hujan', secStart: 7.64, secEnd: 8.74, start: 458, end: 524, dur: 66, typeIn: 'SHEET_DOWN', typeOut: 'LIGHTNING' },
  { id: 'S08', label: 'Marquee', secStart: 8.74, secEnd: 9.86, start: 524, end: 592, dur: 68, typeIn: 'LIGHTNING', typeOut: 'SPIN' },
  { id: 'S09', label: 'Kamera', secStart: 9.86, secEnd: 10.97, start: 592, end: 658, dur: 66, typeIn: 'SPIN', typeOut: 'SHUTTER' },
  { id: 'S10', label: 'Galeri', secStart: 10.97, secEnd: 12.07, start: 658, end: 724, dur: 66, typeIn: 'SHUTTER', typeOut: 'TILE_DIVE' },
  { id: 'S11', label: 'Memo Suara', secStart: 12.07, secEnd: 13.19, start: 724, end: 791, dur: 67, typeIn: 'TILE_DIVE', typeOut: 'WAVE_WIPE' },
  { id: 'S12', label: 'Klimaks', secStart: 13.19, secEnd: 14.3, start: 791, end: 858, dur: 67, typeIn: 'WAVE_WIPE', typeOut: 'GLITCH' },
  { id: 'S13', label: 'Pencarian', secStart: 14.3, secEnd: 15.41, start: 858, end: 925, dur: 67, typeIn: 'GLITCH', typeOut: 'KEYBOARD_PUSH' },
  { id: 'S14', label: 'App Switcher', secStart: 15.41, secEnd: 16.52, start: 925, end: 991, dur: 66, typeIn: 'KEYBOARD_PUSH', typeOut: 'CARD_DIVE' },
  { id: 'S15', label: 'Hening', secStart: 16.52, secEnd: 17.64, start: 991, end: 1058, dur: 67, typeIn: 'CARD_DIVE', typeOut: 'HIT_FLASH' },
  { id: 'S16', label: 'Larut', secStart: 17.64, secEnd: 20.43, start: 1058, end: 1226, dur: 168, typeIn: 'HIT_FLASH', typeOut: 'FADE' },
];
