import React from 'react';
import { FONT_STACKS, TOKENS } from '../../design/tokens';

export interface IosKeyboardProps {
  activeKey?: string;
  sendHighlight?: number;
}

/** Keyboard iOS gelap realistis (proporsi landscape 16:9) dengan sorotan tombol aktif. */
export const IosKeyboard: React.FC<IosKeyboardProps> = ({ activeKey = '', sendHighlight = 0 }) => {
  const row1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
  const row2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
  const row3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];
  const normalized = String(activeKey || '').toLowerCase();

  const renderKey = (
    label: string,
    keyWidth = 148,
    isSpecial = false,
    isPressed = false,
    accentColor: string | null = null
  ) => (
    <div
      key={label}
      style={{
        width: keyWidth,
        height: 64,
        borderRadius: 12,
        backgroundColor: accentColor
          ? accentColor
          : isPressed
          ? 'rgba(169,199,224,0.48)'
          : isSpecial
          ? 'rgba(30,40,56,0.95)'
          : 'rgba(62,74,94,0.94)',
        boxShadow: isPressed
          ? '0 -6px 16px rgba(10,132,255,0.28), inset 0 1px 0 rgba(255,255,255,0.45)'
          : '0 2px 0 rgba(2,4,8,0.65), inset 0 1px 0 rgba(255,255,255,0.14)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: TOKENS.paper,
        fontFamily: FONT_STACKS.ios,
        fontSize: label.length > 2 ? 22 : 30,
        fontWeight: label.length > 2 ? 500 : 400,
        transform: isPressed ? 'translateY(-6px) scale(1.06)' : 'none',
        boxSizing: 'border-box',
      }}
    >
      {label}
    </div>
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 364,
        background: 'linear-gradient(180deg, rgba(16,22,34,0.94) 0%, rgba(10,14,24,0.99) 100%)',
        backdropFilter: 'blur(34px)',
        WebkitBackdropFilter: 'blur(34px)',
        borderTop: '1px solid rgba(244,247,250,0.1)',
        padding: '18px 48px 36px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        boxSizing: 'border-box',
        zIndex: 30,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', gap: 14 }}>
        {row1.map((k) => renderKey(k, 148, false, normalized === k))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 14 }}>
        {row2.map((k) => renderKey(k, 148, false, normalized === k))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 196,
            height: 64,
            borderRadius: 12,
            backgroundColor: 'rgba(30,40,56,0.95)',
            boxShadow: '0 2px 0 rgba(2,4,8,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
            <path d="M12 4L4 13H9V19H15V13H20L12 4Z" stroke={TOKENS.paper} strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ display: 'flex', gap: 14 }}>
          {row3.map((k) => renderKey(k, 148, false, normalized === k))}
        </div>
        <div
          style={{
            width: 196,
            height: 64,
            borderRadius: 12,
            backgroundColor: 'rgba(30,40,56,0.95)',
            boxShadow: '0 2px 0 rgba(2,4,8,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="34" height="28" viewBox="0 0 28 22" fill="none">
            <path d="M9 3H25C26.1 3 27 3.9 27 5V17C27 18.1 26.1 19 25 19H9L2 11L9 3Z" stroke={TOKENS.paper} strokeWidth="2" strokeLinejoin="round" />
            <path d="M14 8L20 14M20 8L14 14" stroke={TOKENS.paper} strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
        {renderKey('123', 220, true, false)}
        <div
          style={{
            width: 160,
            height: 64,
            borderRadius: 12,
            backgroundColor: 'rgba(30,40,56,0.95)',
            boxShadow: '0 2px 0 rgba(2,4,8,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke={TOKENS.paper} strokeWidth="1.9" />
            <path d="M8.5 14.5C9.5 16 10.7 16.5 12 16.5C13.3 16.5 14.5 16 15.5 14.5" stroke={TOKENS.paper} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="9.2" cy="10" r="1.2" fill={TOKENS.paper} />
            <circle cx="14.8" cy="10" r="1.2" fill={TOKENS.paper} />
          </svg>
        </div>
        {renderKey('spasi', 780, false, normalized === ' ')}
        {renderKey('kirim', 340, true, sendHighlight > 0.3, sendHighlight > 0.08 ? TOKENS.iosBlue : 'rgba(10,132,255,0.68)')}
      </div>
    </div>
  );
};
