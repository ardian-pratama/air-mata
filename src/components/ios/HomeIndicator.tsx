import React from 'react';

export interface HomeIndicatorProps {
  light?: boolean;
}

export const HomeIndicator: React.FC<HomeIndicatorProps> = ({ light = true }) => {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 420,
        height: 9,
        borderRadius: 99,
        backgroundColor: light ? 'rgba(244,247,250,0.88)' : 'rgba(5,8,15,0.78)',
        zIndex: 45,
      }}
    />
  );
};
