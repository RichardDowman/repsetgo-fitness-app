import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Circle, Rect, G, Polygon } from 'react-native-svg';

interface BadgeIconProps {
  icon?: string;
  iconType?: string;
  tier?: string;
  size?: number;
}

const TIER_COLORS = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700',
  platinum: '#E5E4E2',
};

export const BadgeIcon: React.FC<BadgeIconProps> = ({ icon, iconType, tier, size = 64 }) => {
  // Determine iconName and tier from props
  let iconName: string;
  let tierValue: string;

  if (iconType && tier) {
    // New format: separate iconType and tier props
    iconName = iconType;
    tierValue = tier;
  } else if (icon && typeof icon === 'string') {
    // Old format: combined "iconName-tier" string
    [iconName, tierValue] = icon.split('-');
  } else {
    // Fallback for missing/invalid props
    return (
      <View>
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Circle cx="32" cy="32" r="30" fill={TIER_COLORS.bronze} opacity="0.2" />
          <Circle cx="32" cy="32" r="20" fill={TIER_COLORS.bronze} />
        </Svg>
      </View>
    );
  }

  const color = TIER_COLORS[tierValue as keyof typeof TIER_COLORS] || TIER_COLORS.bronze;

  const renderIcon = () => {
    switch (iconName) {
      case 'flame':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Flame icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Path
              d="M32 10 C 32 10, 25 20, 25 30 C 25 35, 27 40, 32 42 C 37 40, 39 35, 39 30 C 39 20, 32 10, 32 10 Z"
              fill={color}
              stroke={color}
              strokeWidth="2"
            />
            <Path
              d="M32 20 C 32 20, 28 25, 28 30 C 28 33, 29 36, 32 37 C 35 36, 36 33, 36 30 C 36 25, 32 20, 32 20 Z"
              fill="#FFF"
              opacity="0.5"
            />
          </Svg>
        );

      case 'muscle':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Muscle/Arm icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Path
              d="M 20 25 Q 18 30, 20 35 L 22 40 Q 25 42, 28 40 L 32 35 Q 35 32, 38 30 Q 42 28, 42 25 Q 42 22, 40 20 L 35 18 Q 30 20, 28 22 Q 25 24, 22 23 Q 20 23, 20 25 Z"
              fill={color}
              stroke={color}
              strokeWidth="2"
            />
          </Svg>
        );

      case 'trophy':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Trophy icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Path
              d="M 20 15 L 20 22 Q 20 25, 22 27 L 24 28 M 44 15 L 44 22 Q 44 25, 42 27 L 40 28"
              stroke={color}
              strokeWidth="3"
              fill="none"
            />
            <Path
              d="M 25 15 L 39 15 L 39 25 Q 39 32, 32 35 Q 25 32, 25 25 Z"
              fill={color}
            />
            <Rect x="28" y="35" width="8" height="10" fill={color} />
            <Rect x="24" y="45" width="16" height="4" fill={color} />
          </Svg>
        );

      case 'crown':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Crown icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Polygon
              points="15,35 20,25 25,30 32,20 39,30 44,25 49,35 49,45 15,45"
              fill={color}
              stroke={color}
              strokeWidth="2"
            />
            <Circle cx="20" cy="25" r="3" fill="#FFF" />
            <Circle cx="32" cy="20" r="3" fill="#FFF" />
            <Circle cx="44" cy="25" r="3" fill="#FFF" />
          </Svg>
        );

      case 'runner':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Runner icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Circle cx="35" cy="18" r="4" fill={color} />
            <Path
              d="M 35 22 L 35 32 M 35 28 L 42 26 M 35 32 L 38 42 M 35 32 L 28 40 M 38 42 L 40 48 M 28 40 L 22 46"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </Svg>
        );

      case 'lightning':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Lightning bolt icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Path
              d="M 35 10 L 25 32 L 32 32 L 29 54 L 42 28 L 35 28 Z"
              fill={color}
              stroke={color}
              strokeWidth="1"
            />
          </Svg>
        );

      case 'barbell':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Barbell icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Rect x="25" y="30" width="14" height="4" fill={color} />
            <Rect x="15" y="26" width="10" height="12" fill={color} />
            <Rect x="39" y="26" width="10" height="12" fill={color} />
            <Rect x="12" y="28" width="3" height="8" fill={color} />
            <Rect x="49" y="28" width="3" height="8" fill={color} />
          </Svg>
        );

      case 'squat':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Squat icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Circle cx="32" cy="18" r="4" fill={color} />
            <Path
              d="M 32 22 L 32 32 M 25 28 L 39 28 M 32 32 L 26 42 M 32 32 L 38 42 M 26 42 L 26 48 M 38 42 L 38 48"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </Svg>
        );

      case 'deadlift':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Deadlift icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Circle cx="32" cy="20" r="4" fill={color} />
            <Path
              d="M 32 24 L 32 35 M 25 30 L 39 30 M 32 35 L 28 45 M 32 35 L 36 45 M 28 45 L 28 50 M 36 45 L 36 50"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <Rect x="25" y="48" width="14" height="3" rx="1" fill={color} />
          </Svg>
        );

      case 'calendar':
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {/* Calendar icon */}
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Rect x="18" y="20" width="28" height="26" rx="2" fill="none" stroke={color} strokeWidth="3" />
            <Rect x="18" y="20" width="28" height="8" fill={color} />
            <Path d="M 24 18 L 24 22 M 40 18 L 40 22" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <Path d="M 24 34 L 28 34 M 30 34 L 34 34 M 36 34 L 40 34 M 24 38 L 28 38 M 30 38 L 34 38" stroke={color} strokeWidth="2" strokeLinecap="round" />
          </Svg>
        );

      default:
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            <Circle cx="32" cy="32" r="30" fill={color} opacity="0.2" />
            <Circle cx="32" cy="32" r="20" fill={color} />
            <Circle cx="32" cy="32" r="15" fill="#FFF" opacity="0.3" />
          </Svg>
        );
    }
  };

  return <View>{renderIcon()}</View>;
};
