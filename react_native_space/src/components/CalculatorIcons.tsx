import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface IconProps {
  color: string;
  size?: number;
}

export const StrengthIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="dumbbell" size={size} color={color} />
);

export const FireIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="fire" size={size} color={color} />
);

export const ProteinIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="food-drumstick" size={size} color={color} />
);

export const PlayIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="play-circle" size={size} color={color} />
);
