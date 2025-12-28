import React from 'react';
import { View } from 'react-native';
import { Icon } from 'react-native-paper';

interface IconProps {
  color: string;
  size?: number;
}

export const StrengthIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="dumbbell" size={size} color={color} />
  </View>
);

export const FireIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="fire" size={size} color={color} />
  </View>
);

export const ProteinIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="food-drumstick" size={size} color={color} />
  </View>
);

export const PlayIcon: React.FC<IconProps> = ({ color, size = 24 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <Icon source="play-circle" size={size} color={color} />
  </View>
);
