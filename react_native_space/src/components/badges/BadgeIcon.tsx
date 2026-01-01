import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

interface BadgeIconProps {
  icon?: string;
  iconType?: string;
  tier?: string;
  size?: number;
}

// UPGRADED: Professional medal colors with metallic gradients
const TIER_CONFIG = {
  bronze: {
    colors: ['#CD7F32', '#8B4513', '#CD7F32'],
    iconColor: '#FFFFFF',
    glowColor: 'rgba(205, 127, 50, 0.4)',
  },
  silver: {
    colors: ['#E8E8E8', '#C0C0C0', '#A8A8A8'],
    iconColor: '#2C2C2C',
    glowColor: 'rgba(192, 192, 192, 0.5)',
  },
  gold: {
    colors: ['#FFD700', '#FFA500', '#FFD700'],
    iconColor: '#FFFFFF',
    glowColor: 'rgba(255, 215, 0, 0.6)',
  },
  platinum: {
    colors: ['#F0F0F0', '#E5E4E2', '#D0D0D0'],
    iconColor: '#1A1A1A',
    glowColor: 'rgba(229, 228, 226, 0.5)',
  },
};

// UPGRADED: Map badge types to proper Ionicons
const ICON_MAP: Record<string, string> = {
  // Workout badges
  flame: 'flame',
  muscle: 'fitness',
  trophy: 'trophy',
  crown: 'ribbon',
  barbell: 'barbell',
  
  // Milestone badges
  runner: 'walk',
  lightning: 'flash',
  squat: 'body',
  deadlift: 'fitness-outline',
  calendar: 'calendar',
  
  // Cardio badges
  heart: 'heart',
  bike: 'bicycle',
  
  // Flexibility badges
  stretch: 'body-outline',
  
  // Default
  default: 'medal',
};

export const BadgeIcon: React.FC<BadgeIconProps> = ({ icon, iconType, tier, size = 64 }) => {
  // Determine iconName and tier from props
  let iconName: string;
  let tierValue: string;

  if (iconType && tier) {
    iconName = iconType;
    tierValue = tier;
  } else if (icon && typeof icon === 'string') {
    [iconName, tierValue] = icon.split('-');
  } else {
    iconName = 'trophy';
    tierValue = 'bronze';
  }

  const config = TIER_CONFIG[tierValue as keyof typeof TIER_CONFIG] || TIER_CONFIG.bronze;
  const ionicon = ICON_MAP[iconName] || ICON_MAP.default;
  const iconSize = size * 0.5;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Glow effect */}
      <View 
        style={[
          styles.glow,
          {
            width: size * 1.1,
            height: size * 1.1,
            borderRadius: size * 0.55,
            backgroundColor: config.glowColor,
          }
        ]}
      />
      
      {/* Medal background with gradient */}
      <Svg width={size} height={size} style={styles.medal}>
        <Defs>
          <RadialGradient id={`grad-${tierValue}`} cx="50%" cy="40%">
            <Stop offset="0%" stopColor={config.colors[0]} stopOpacity="1" />
            <Stop offset="50%" stopColor={config.colors[1]} stopOpacity="1" />
            <Stop offset="100%" stopColor={config.colors[2]} stopOpacity="1" />
          </RadialGradient>
        </Defs>
        <Circle 
          cx={size / 2} 
          cy={size / 2} 
          r={size / 2 - 2} 
          fill={`url(#grad-${tierValue})`}
          stroke={config.colors[2]}
          strokeWidth="3"
        />
        {/* Inner ring for depth */}
        <Circle 
          cx={size / 2} 
          cy={size / 2} 
          r={size / 2 - 8} 
          fill="none"
          stroke={config.colors[0]}
          strokeWidth="2"
          opacity="0.4"
        />
      </Svg>
      
      {/* Icon */}
      <View style={styles.iconContainer}>
        <Ionicons 
          name={ionicon as any} 
          size={iconSize} 
          color={config.iconColor}
          style={styles.icon}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    top: 0,
    left: 0,
    transform: [{ translateX: '-5%' }, { translateY: '-5%' }],
  },
  medal: {
    position: 'absolute',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  icon: {
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
});
