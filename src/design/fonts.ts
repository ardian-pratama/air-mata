const GOOGLE_FONT_ID = 'airmata-google-fonts';
const GOOGLE_FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Inter+Tight:wght@700;800;900&family=Inter:wght@400;500;600;700&display=swap';

/**
 * Memuat stylesheet font di lingkungan browser Remotion tanpa paket eksternal.
 * Aman dipanggil berulang kali; otomatis fallback ke system sans/serif saat offline.
 */
export function loadProjectFonts(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(GOOGLE_FONT_ID)) return;
  try {
    const link = document.createElement('link');
    link.id = GOOGLE_FONT_ID;
    link.rel = 'stylesheet';
    link.href = GOOGLE_FONT_HREF;
    document.head.appendChild(link);
  } catch {
    // Abaikan bila lingkungan membatasi injeksi stylesheet
  }
}
