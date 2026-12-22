import React from 'react';

export interface DynamicIslandProps {
  width?: number;
  height?: number;
  active?: boolean;
}

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  width = 216,
  height = 52,
  active = false,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 18,
        left: '50%',
        transform: 'translateX(-50%)',
        width: active ? width + 32 : width,
        height,
        borderRadius: height / 2,
        backgroundColor: '#020408',
        boxShadow: '0 0 0 1px rgba(244,247,250,0.12), 0 10px 26px rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        padding: '0 14px',
        zIndex: 40,
      }}
    >
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 38% 35%, #2F5D8A 0%, #0D1B2E 42%, #020408 82%)',
          border: '2px solid rgba(169,199,224,0.16)',
        }}
      />
    </div>
  );
};
