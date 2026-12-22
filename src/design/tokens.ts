export const TOKENS = {
  ink: '#05080F',
  navy: '#0D1B2E',
  tide: '#2F5D8A',
  mist: '#A9C7E0',
  paper: '#F4F7FA',
  amber: '#FFB45C',
  iosBlue: '#0A84FF',
  iosYellow: '#FFD60A',
} as const;

export const SAFE_AREA = {
  top: 90,
  bottom: 110,
  left: 120,
  right: 120,
  maxWidth: 1680,
} as const;

export const FONT_STACKS = {
  display: "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
  serif: "'Instrument Serif', Georgia, 'Times New Roman', serif",
  ios: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
} as const;
