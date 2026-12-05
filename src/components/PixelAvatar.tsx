import React from 'react';

export type CharacterChoice = 'boy' | 'girl';

interface PixelAvatarProps {
  character: CharacterChoice;
  size?: number;
  className?: string;
}

export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  character,
  size = 44,
  className = '',
}) => {
  if (character === 'girl') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className={className}
        aria-label="Young Girl Pixel Avatar"
      >
        {/* Pigtails / Hair */}
        <rect x="3" y="2" width="10" height="2" fill="#ffb703" />
        <rect x="2" y="3" width="2" height="4" fill="#ffb703" />
        <rect x="12" y="3" width="2" height="4" fill="#ffb703" />
        {/* Head / Face */}
        <rect x="5" y="3" width="6" height="5" fill="#ffd6b8" />
        {/* Cyber Visor */}
        <rect x="5" y="4" width="6" height="2" fill="#00f5d4" />
        <rect x="6" y="4" width="1" height="1" fill="#ffffff" />
        {/* Jacket / Hoodie */}
        <rect x="4" y="8" width="8" height="4" fill="#ff4d6d" />
        <rect x="6" y="8" width="4" height="4" fill="#00f5d4" />
        {/* Arms */}
        <rect x="3" y="8" width="1" height="3" fill="#ffd6b8" />
        <rect x="12" y="8" width="1" height="3" fill="#ffd6b8" />
        {/* Legs & Sneakers */}
        <rect x="5" y="12" width="2" height="2" fill="#1e2c45" />
        <rect x="9" y="12" width="2" height="2" fill="#1e2c45" />
        <rect x="4" y="14" width="3" height="1" fill="#00f5d4" />
        <rect x="9" y="14" width="3" height="1" fill="#00f5d4" />
      </svg>
    );
  }

  // Young Boy
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-label="Young Boy Pixel Avatar"
    >
      {/* Cap / Hair */}
      <rect x="4" y="1" width="8" height="2" fill="#00f5d4" />
      <rect x="5" y="2" width="8" height="1" fill="#ffb703" />
      {/* Head / Face */}
      <rect x="5" y="3" width="6" height="5" fill="#f5c6a5" />
      {/* Cyber Visor */}
      <rect x="5" y="4" width="6" height="2" fill="#090d16" />
      <rect x="6" y="4" width="4" height="1" fill="#00f5d4" />
      {/* Hoodie */}
      <rect x="4" y="8" width="8" height="4" fill="#1e2c45" />
      <rect x="6" y="8" width="4" height="4" fill="#ffb703" />
      {/* Arms */}
      <rect x="3" y="8" width="1" height="3" fill="#f5c6a5" />
      <rect x="12" y="8" width="1" height="3" fill="#f5c6a5" />
      {/* Legs & Sneakers */}
      <rect x="5" y="12" width="2" height="2" fill="#0f1624" />
      <rect x="9" y="12" width="2" height="2" fill="#0f1624" />
      <rect x="4" y="14" width="3" height="1" fill="#ffb703" />
      <rect x="9" y="14" width="3" height="1" fill="#ffb703" />
    </svg>
  );
};
