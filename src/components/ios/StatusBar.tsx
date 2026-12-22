import React from 'react';
import { FONT_STACKS, TOKENS } from '../../design/tokens';

export interface StatusBarProps {
  light?: boolean;
  showTime?: boolean;
  timeText?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  light = true,
  showTime = true,
  timeText = '22:14',
}) => {
  const color = light ? TOKENS.paper : TOKENS.ink;
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 82,
        padding: '16px 64px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: FONT_STACKS.ios,
        fontSize: 28,
        fontWeight: 600,
        letterSpacing: '-0.02em',
        color,
        zIndex: 35,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ width: 200, display: 'flex', alignItems: 'center' }}>
        {showTime ? timeText : ''}
      </div>
      <div style={{ width: 200, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }}>
        <svg width="32" height="20" viewBox="0 0 38 24" fill={color}>
          <rect x="0" y="15" width="6" height="9" rx="2" />
          <rect x="10" y="10" width="6" height="14" rx="2" />
          <rect x="20" y="5" width="6" height="19" rx="2" />
          <rect x="30" y="0" width="6" height="24" rx="2" />
        </svg>
        <svg width="28" height="20" viewBox="0 0 34 24" fill="none">
          <path d="M2 7C10.5 -0.5 23.5 -0.5 32 7" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M7.5 13C13 8 21 8 26.5 13" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="17" cy="19.5" r="3.2" fill={color} />
        </svg>
        <svg width="48" height="22" viewBox="0 0 58 26" fill="none">
          <rect x="1.5" y="1.5" width="49" height="23" rx="7" stroke={color} strokeOpacity="0.45" strokeWidth="2.6" />
          <rect x="5" y="5" width="38" height="16" rx="4" fill={color} />
          <path d="M53.5 9V17C55.6 16.2 56.5 14.6 56.5 13C56.5 11.4 55.6 9.8 53.5 9Z" fill={color} fillOpacity="0.45" />
        </svg>
      </div>
    </div>
  );
};
