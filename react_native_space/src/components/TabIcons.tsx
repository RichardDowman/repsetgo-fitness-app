import React from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

interface IconProps {
  color: string;
  size?: number;
}

export const HomeIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Ionicons name="home" size={size} color={color} />
);

export const JournalIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Ionicons name="document-text" size={size} color={color} />
);

export const ProgressIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Ionicons name="stats-chart" size={size} color={color} />
);

export const VideosIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Ionicons name="play-circle" size={size} color={color} />
);

export const ProfileIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Ionicons name="person" size={size} color={color} />
);

export const CalculatorIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Ionicons name="calculator" size={size} color={color} />
);

export const PlusIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Ionicons name="add" size={size} color={color} />
);

export const GraphIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <Ionicons name="bar-chart" size={size} color={color} />
);

export const NutritionIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <MaterialCommunityIcons name="food-apple" size={size} color={color} />
);