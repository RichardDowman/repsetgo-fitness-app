import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface IconProps {
  color: string;
  size?: number;
}

export const HomeIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="home" size={size} color={color} />
);

export const JournalIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="notebook" size={size} color={color} />
);

export const ProgressIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="chart-line" size={size} color={color} />
);

export const VideosIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="play-circle" size={size} color={color} />
);

export const ProfileIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="account" size={size} color={color} />
);

export const CalculatorIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="calculator" size={size} color={color} />
);

export const PlusIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="plus" size={size} color={color} />
);

export const GraphIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="chart-bar" size={size} color={color} />
);

export const NutritionIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="food-apple" size={size} color={color} />
);