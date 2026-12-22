import React from 'react';
import type { SceneId } from '../config/timeline';
import { S01_Lockscreen } from './S01_Lockscreen';
import { S02_Pesan } from './S02_Pesan';
import { S03_Tumpuk } from './S03_Tumpuk';
import { S04_Catatan } from './S04_Catatan';
import { S05_LensaAir } from './S05_LensaAir';
import { S06_Pemutar } from './S06_Pemutar';
import { S07_Hujan } from './S07_Hujan';
import { S08_Marquee } from './S08_Marquee';
import { S09_Kamera } from './S09_Kamera';
import { S10_Galeri } from './S10_Galeri';
import { S11_MemoSuara } from './S11_MemoSuara';
import { S12_Klimaks } from './S12_Klimaks';
import { S13_Pencarian } from './S13_Pencarian';
import { S14_AppSwitcher } from './S14_AppSwitcher';
import { S15_Hening } from './S15_Hening';
import { S16_Larut } from './S16_Larut';

export const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
  S01: S01_Lockscreen,
  S02: S02_Pesan,
  S03: S03_Tumpuk,
  S04: S04_Catatan,
  S05: S05_LensaAir,
  S06: S06_Pemutar,
  S07: S07_Hujan,
  S08: S08_Marquee,
  S09: S09_Kamera,
  S10: S10_Galeri,
  S11: S11_MemoSuara,
  S12: S12_Klimaks,
  S13: S13_Pencarian,
  S14: S14_AppSwitcher,
  S15: S15_Hening,
  S16: S16_Larut,
};
