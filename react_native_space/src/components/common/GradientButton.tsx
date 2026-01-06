import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../constants/colors';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface GradientButtonProps {
  onPress: () => void;
  title: string;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode | string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  gradientColors?: string[];
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  onPress,
  title,
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  gradientColors = ['#3B72B8', '#09428A', '#08366F'],
}) => {
  // Use CSS gradient for web
  if (Platform.OS === 'web') {
    const webGradientStyle = {
      // @ts-ignore - CSS gradient for web
      backgroundImage: `linear-gradient(to bottom, ${gradientColors.join(', ')})`,
    };

    return (
      <TouchableOpacity
        style={[styles.button, style]}
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.85}
      >
        <View style={[styles.gradient, disabled && styles.disabled, webGradientStyle]}>
          <View style={styles.content}>
            {icon && (
              <View style={styles.iconWrapper}>
                {typeof icon === 'string' ? (
                  <Icon name={icon} size={20} color={COLORS.white} />
                ) : (
                  icon
                )}
              </View>
            )}
            <Text style={[styles.text, textStyle, disabled && styles.disabledText]}>
              {loading ? 'Loading...' : title}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.gradient, disabled && styles.disabled]}
      >
        <View style={styles.content}>
          {icon && (
            <View style={styles.iconWrapper}>
              {typeof icon === 'string' ? (
                <Icon name={icon} size={20} color={COLORS.white} />
              ) : (
                icon
              )}
            </View>
          )}
          <Text style={[styles.text, textStyle, disabled && styles.disabledText]}>
            {loading ? 'Loading...' : title}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradient: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    marginRight: 8,
  },
  text: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
  disabledText: {
    opacity: 0.7,
  },
});