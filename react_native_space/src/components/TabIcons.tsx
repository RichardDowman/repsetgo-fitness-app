import React from 'react';
import { View } from 'react-native';
import { Icon } from 'react-native-paper';

interface IconProps {
  color: string;
  size?: number;
}

export const HomeIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="home" size={size} color={color} />
  </View>
);

export const JournalIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="notebook" size={size} color={color} />
  </View>
);

export const ProgressIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="chart-line" size={size} color={color} />
  </View>
);

export const VideosIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="play-circle" size={size} color={color} />
  </View>
);

export const ProfileIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="account" size={size} color={color} />
  </View>
);

export const CalculatorIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="calculator" size={size} color={color} />
  </View>
);

export const PlusIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="plus" size={size} color={color} />
  </View>
);

export const GraphIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="chart-bar" size={size} color={color} />
  </View>
);

export const NutritionIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="food-apple" size={size} color={color} />
  </View>
);

export const ProgramsIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="calendar-month" size={size} color={color} />
  </View>
);