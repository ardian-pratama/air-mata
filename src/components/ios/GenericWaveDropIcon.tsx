import React from 'react';
import { TOKENS } from '../../design/tokens';

export interface GenericWaveDropIconProps {
  size?: number;
}

/** Ikon tetes gelombang generik bergaya iOS (tanpa logo merek resmi). */
export const GenericWaveDropIcon: React.FC<GenericWaveDropIconProps> = ({ size = 56 }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.26),
        background: `linear-gradient(155deg, ${TOKENS.iosBlue} 0%, ${TOKENS.tide} 55%, ${TOKENS.navy} 100%)`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.38), 0 10px 24px rgba(5,8,15,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 28 28" fill="none">
        <path
          d="M14 3.5C14 3.5 6.5 12.2 6.5 17.5C6.5 21.64 9.86 25 14 25C18.14 25 21.5 21.64 21.5 17.5C21.5 12.2 14 3.5 14 3.5Z"
          fill={TOKENS.paper}
          fillOpacity="0.95"
        />
        <path
          d="M10.5 18.2C11.1 20.1 12.7 21.2 14.5 21.3"
          stroke={TOKENS.iosBlue}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
