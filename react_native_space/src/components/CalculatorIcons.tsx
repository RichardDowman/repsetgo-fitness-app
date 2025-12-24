import React from 'react';
import Svg, { Path, Circle, Line, Rect } from 'react-native-svg';

interface IconProps {
  color: string;
  size?: number;
}

export const StrengthIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M2 12H6M18 12H22M6 8V16M18 8V16M9 5V19M15 5V19"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Rect
      x="7"
      y="10"
      width="2"
      height="4"
      rx="1"
      fill={color}
    />
    <Rect
      x="15"
      y="10"
      width="2"
      height="4"
      rx="1"
      fill={color}
    />
  </Svg>
);

export const FireIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2C9 2 7 4 7 7C7 9 8 10 8 12C8 14 7 15 7 17C7 20 9 22 12 22C15 22 17 20 17 17C17 15 16 14 16 12C16 10 17 9 17 7C17 4 15 2 12 2Z"
      fill={color}
      opacity="0.2"
    />
    <Path
      d="M12 2C9 2 7 4 7 7C7 9 8 10 8 12C8 14 7 15 7 17C7 20 9 22 12 22C15 22 17 20 17 17C17 15 16 14 16 12C16 10 17 9 17 7C17 4 15 2 12 2Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ProteinIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="3" stroke={color} strokeWidth="2" />
    <Circle cx="8" cy="14" r="2" stroke={color} strokeWidth="2" />
    <Circle cx="16" cy="14" r="2" stroke={color} strokeWidth="2" />
    <Circle cx="12" cy="18" r="2" stroke={color} strokeWidth="2" />
    <Line x1="12" y1="11" x2="10" y2="12.5" stroke={color} strokeWidth="2" />
    <Line x1="12" y1="11" x2="14" y2="12.5" stroke={color} strokeWidth="2" />
    <Line x1="10" y1="15" x2="12" y2="16" stroke={color} strokeWidth="2" />
    <Line x1="14" y1="15" x2="12" y2="16" stroke={color} strokeWidth="2" />
  </Svg>
);

export const PlayIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle
      cx="12"
      cy="12"
      r="10"
      stroke={color}
      strokeWidth="2"
    />
    <Path
      d="M10 8L16 12L10 16V8Z"
      fill={color}
    />
  </Svg>
);
