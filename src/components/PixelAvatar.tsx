import React from 'react';
import { AvatarAccent, AvatarAccessory, AvatarBase, DynamicAvatarConfig } from '../data/studentStore';

export type CharacterChoice = 'boy' | 'girl';

export const ACCENT_HEX: Record<AvatarAccent, string> = {
  cyan: '#00f5d4',
  amber: '#ffb703',
  coral: '#ff4d6d',
  purple: '#a855f7',
  lime: '#84cc16',
};

export const AVATAR_BASES: Array<{ id: AvatarBase; label: string }> = [
  { id: 'boy', label: 'Cyber Boy' },
  { id: 'girl', label: 'Cyber Girl' },
  { id: 'robot', label: 'Robo-Bot' },
  { id: 'alien', label: 'Star Alien' },
  { id: 'cat', label: 'Pixel Cat' },
  { id: 'astronaut', label: 'Astro Kid' },
  { id: 'ninja', label: 'Shadow Ninja' },
  { id: 'wizard', label: 'Math Wizard' },
];

export const AVATAR_ACCENTS: Array<{ id: AvatarAccent; label: string; hex: string }> = [
  { id: 'cyan', label: 'Neon Cyan', hex: '#00f5d4' },
  { id: 'amber', label: 'Solar Gold', hex: '#ffb703' },
  { id: 'coral', label: 'Arcade Pink', hex: '#ff4d6d' },
  { id: 'purple', label: 'Galaxy Purple', hex: '#a855f7' },
  { id: 'lime', label: 'Pixel Lime', hex: '#84cc16' },
];

export const AVATAR_ACCESSORIES: Array<{ id: AvatarAccessory; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'crown', label: 'Crown' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'halo', label: 'Star Halo' },
];

interface PixelAvatarProps {
  character?: CharacterChoice;
  avatar?: DynamicAvatarConfig;
  size?: number;
  animate?: boolean;
  className?: string;
}

export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  character = 'boy',
  avatar,
  size = 44,
  animate = false,
  className = '',
}) => {
  const base: AvatarBase = avatar?.base ?? character;
  const accentHex = ACCENT_HEX[avatar?.accent ?? 'cyan'];
  const accessory: AvatarAccessory = avatar?.accessory ?? 'none';

  const renderAccessory = () => {
    if (accessory === 'crown') {
      return (
        <>
          <rect x="4" y="0" width="1" height="2" fill="#ffb703" />
          <rect x="7" y="0" width="2" height="2" fill="#ffb703" />
          <rect x="11" y="0" width="1" height="2" fill="#ffb703" />
          <rect x="4" y="1" width="8" height="1" fill="#ffb703" />
        </>
      );
    }
    if (accessory === 'headphones') {
      return (
        <>
          <rect x="3" y="2" width="10" height="1" fill="#e2e8f0" />
          <rect x="3" y="3" width="1" height="4" fill={accentHex} />
          <rect x="12" y="3" width="1" height="4" fill={accentHex} />
        </>
      );
    }
    if (accessory === 'sparkles') {
      return (
        <>
          <rect x="1" y="1" width="1" height="1" fill="#ffb703" />
          <rect x="14" y="2" width="1" height="1" fill={accentHex} />
          <rect x="1" y="10" width="1" height="1" fill={accentHex} />
          <rect x="14" y="9" width="1" height="1" fill="#ffb703" />
        </>
      );
    }
    if (accessory === 'halo') {
      return (
        <>
          <rect x="5" y="0" width="6" height="1" fill="#fde047" />
        </>
      );
    }
    return null;
  };

  const renderBase = () => {
    switch (base) {
      case 'girl':
        return (
          <>
            <rect x="3" y="2" width="10" height="2" fill="#ffb703" />
            <rect x="2" y="3" width="2" height="4" fill="#ffb703" />
            <rect x="12" y="3" width="2" height="4" fill="#ffb703" />
            <rect x="5" y="3" width="6" height="5" fill="#ffd6b8" />
            <rect x="5" y="4" width="6" height="2" fill={accentHex} />
            <rect x="6" y="4" width="1" height="1" fill="#ffffff" />
            <rect x="4" y="8" width="8" height="4" fill="#ff4d6d" />
            <rect x="6" y="8" width="4" height="4" fill={accentHex} />
            <rect x="3" y="8" width="1" height="3" fill="#ffd6b8" />
            <rect x="12" y="8" width="1" height="3" fill="#ffd6b8" />
            <rect x="5" y="12" width="2" height="2" fill="#1e2c45" />
            <rect x="9" y="12" width="2" height="2" fill="#1e2c45" />
            <rect x="4" y="14" width="3" height="1" fill={accentHex} />
            <rect x="9" y="14" width="3" height="1" fill={accentHex} />
          </>
        );
      case 'robot':
        return (
          <>
            <rect x="7" y="1" width="2" height="1" fill={accentHex} />
            <rect x="4" y="2" width="8" height="6" fill="#94a3b8" />
            <rect x="5" y="4" width="2" height="2" fill={accentHex} />
            <rect x="9" y="4" width="2" height="2" fill={accentHex} />
            <rect x="6" y="7" width="4" height="1" fill="#1e293b" />
            <rect x="4" y="8" width="8" height="4" fill="#475569" />
            <rect x="6" y="9" width="4" height="2" fill={accentHex} />
            <rect x="3" y="8" width="1" height="3" fill="#94a3b8" />
            <rect x="12" y="8" width="1" height="3" fill="#94a3b8" />
            <rect x="5" y="12" width="2" height="3" fill="#334155" />
            <rect x="9" y="12" width="2" height="3" fill="#334155" />
          </>
        );
      case 'alien':
        return (
          <>
            <rect x="4" y="1" width="1" height="2" fill="#84cc16" />
            <rect x="11" y="1" width="1" height="2" fill="#84cc16" />
            <rect x="4" y="2" width="8" height="6" fill="#84cc16" />
            <rect x="5" y="4" width="2" height="2" fill="#090d16" />
            <rect x="9" y="4" width="2" height="2" fill="#090d16" />
            <rect x="5" y="4" width="1" height="1" fill={accentHex} />
            <rect x="9" y="4" width="1" height="1" fill={accentHex} />
            <rect x="4" y="8" width="8" height="4" fill="#3b0764" />
            <rect x="6" y="9" width="4" height="2" fill={accentHex} />
            <rect x="3" y="8" width="1" height="3" fill="#84cc16" />
            <rect x="12" y="8" width="1" height="3" fill="#84cc16" />
            <rect x="5" y="12" width="2" height="3" fill="#4c1d95" />
            <rect x="9" y="12" width="2" height="3" fill="#4c1d95" />
          </>
        );
      case 'cat':
        return (
          <>
            <rect x="4" y="1" width="2" height="2" fill="#f97316" />
            <rect x="10" y="1" width="2" height="2" fill="#f97316" />
            <rect x="4" y="3" width="8" height="5" fill="#fb923c" />
            <rect x="5" y="4" width="2" height="2" fill="#090d16" />
            <rect x="9" y="4" width="2" height="2" fill="#090d16" />
            <rect x="7" y="6" width="2" height="1" fill="#ff4d6d" />
            <rect x="4" y="8" width="8" height="4" fill={accentHex} />
            <rect x="6" y="8" width="4" height="4" fill="#ffffff" />
            <rect x="3" y="8" width="1" height="3" fill="#fb923c" />
            <rect x="12" y="8" width="1" height="3" fill="#fb923c" />
            <rect x="5" y="12" width="2" height="3" fill="#ea580c" />
            <rect x="9" y="12" width="2" height="3" fill="#ea580c" />
          </>
        );
      case 'astronaut':
        return (
          <>
            <rect x="4" y="2" width="8" height="6" fill="#f8fafc" />
            <rect x="5" y="3" width="6" height="4" fill="#0f172a" />
            <rect x="6" y="4" width="4" height="2" fill={accentHex} />
            <rect x="4" y="8" width="8" height="4" fill="#e2e8f0" />
            <rect x="6" y="9" width="4" height="2" fill="#ff4d6d" />
            <rect x="3" y="8" width="1" height="3" fill="#cbd5e1" />
            <rect x="12" y="8" width="1" height="3" fill="#cbd5e1" />
            <rect x="5" y="12" width="2" height="3" fill="#f8fafc" />
            <rect x="9" y="12" width="2" height="3" fill="#f8fafc" />
          </>
        );
      case 'ninja':
        return (
          <>
            <rect x="4" y="2" width="8" height="6" fill="#1e293b" />
            <rect x="4" y="3" width="8" height="1" fill={accentHex} />
            <rect x="5" y="4" width="6" height="2" fill="#f5c6a5" />
            <rect x="6" y="4" width="1" height="2" fill="#090d16" />
            <rect x="9" y="4" width="1" height="2" fill="#090d16" />
            <rect x="4" y="8" width="8" height="4" fill="#0f172a" />
            <rect x="6" y="8" width="4" height="4" fill={accentHex} />
            <rect x="3" y="8" width="1" height="3" fill="#1e293b" />
            <rect x="12" y="8" width="1" height="3" fill="#1e293b" />
            <rect x="5" y="12" width="2" height="3" fill="#0f172a" />
            <rect x="9" y="12" width="2" height="3" fill="#0f172a" />
          </>
        );
      case 'wizard':
        return (
          <>
            <rect x="6" y="0" width="4" height="2" fill="#6366f1" />
            <rect x="3" y="2" width="10" height="1" fill="#4f46e5" />
            <rect x="5" y="3" width="6" height="5" fill="#ffd6b8" />
            <rect x="6" y="4" width="1" height="2" fill="#090d16" />
            <rect x="9" y="4" width="1" height="2" fill="#090d16" />
            <rect x="5" y="7" width="6" height="1" fill="#e2e8f0" />
            <rect x="4" y="8" width="8" height="5" fill="#4338ca" />
            <rect x="6" y="9" width="4" height="2" fill={accentHex} />
            <rect x="3" y="8" width="1" height="3" fill="#ffd6b8" />
            <rect x="12" y="8" width="1" height="3" fill="#ffd6b8" />
            <rect x="5" y="13" width="2" height="2" fill="#312e81" />
            <rect x="9" y="13" width="2" height="2" fill="#312e81" />
          </>
        );
      case 'boy':
      default:
        return (
          <>
            <rect x="4" y="1" width="8" height="2" fill={accentHex} />
            <rect x="5" y="2" width="8" height="1" fill="#ffb703" />
            <rect x="5" y="3" width="6" height="5" fill="#f5c6a5" />
            <rect x="5" y="4" width="6" height="2" fill="#090d16" />
            <rect x="6" y="4" width="4" height="1" fill={accentHex} />
            <rect x="4" y="8" width="8" height="4" fill="#1e2c45" />
            <rect x="6" y="8" width="4" height="4" fill="#ffb703" />
            <rect x="3" y="8" width="1" height="3" fill="#f5c6a5" />
            <rect x="12" y="8" width="1" height="3" fill="#f5c6a5" />
            <rect x="5" y="12" width="2" height="2" fill="#0f1624" />
            <rect x="9" y="12" width="2" height="2" fill="#0f1624" />
            <rect x="4" y="14" width="3" height="1" fill="#ffb703" />
            <rect x="9" y="14" width="3" height="1" fill="#ffb703" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`${animate ? 'animate-bounce' : ''} ${className}`}
      aria-label={`${base} Pixel Avatar`}
    >
      {renderBase()}
      {renderAccessory()}
    </svg>
  );
};
