import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { Card } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors';

interface AnimatedStreakCardProps {
  type: 'fire' | 'trophy';
  value: number;
  label: string;
}

export const AnimatedStreakCard: React.FC<AnimatedStreakCardProps> = ({ type, value, label }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const countAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();

    // Counter animation
    Animated.timing(countAnim, {
      toValue: value,
      duration: 1000,
      useNativeDriver: false,
    }).start();

    // Continuous glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [value]);

  const animatedValue = countAnim.interpolate({
    inputRange: [0, value],
    outputRange: [0, value],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const iconGradients = {
    fire: ['#FF4500', '#FF8C00', '#FFD700'],
    trophy: ['#FFD700', '#FFA500', '#FF8C00'],
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          {/* Animated Icon with Gradient */}
          <View style={styles.iconContainer}>
            <Animated.View style={[styles.glowCircle, { opacity: glowOpacity }]}>
              <LinearGradient
                colors={iconGradients[type]}
                style={styles.gradientCircle}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
            </Animated.View>
            <View style={styles.iconWrapper}>
              {type === 'fire' ? <FireIcon /> : <TrophyIcon />}
            </View>
          </View>

          {/* Animated Counter */}
          <Animated.Text style={styles.statNumber}>
            {Platform.OS === 'web' ? value : Math.round(Number(animatedValue))}
          </Animated.Text>
          <Text style={styles.statLabel}>{label}</Text>
        </Card.Content>
      </Card>
    </Animated.View>
  );
};

// Custom Fire Icon Component
const FireIcon = () => (
  <View style={styles.fireIcon}>
    <LinearGradient
      colors={['#FF4500', '#FF8C00', '#FFD700']}
      style={styles.fireGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <View style={styles.fireShape}>
        <Text style={styles.fireEmoji}>🔥</Text>
      </View>
    </LinearGradient>
  </View>
);

// Custom Trophy Icon Component
const TrophyIcon = () => (
  <View style={styles.trophyIcon}>
    <LinearGradient
      colors={['#FFD700', '#FFA500', '#FF8C00']}
      style={styles.trophyGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <View style={styles.trophyShape}>
        <Text style={styles.trophyEmoji}>🏆</Text>
      </View>
    </LinearGradient>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: 6,
    backgroundColor: COLORS.white,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    borderRadius: 12,
  },
  content: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  iconContainer: {
    position: 'relative',
    width: 60,
    height: 60,
    marginBottom: 12,
  },
  glowCircle: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
  },
  gradientCircle: {
    width: '100%',
    height: '100%',
    opacity: 0.3,
  },
  iconWrapper: {
    position: 'absolute',
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fireIcon: {
    width: 48,
    height: 48,
  },
  fireGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fireShape: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  fireEmoji: {
    fontSize: 36,
  },
  trophyIcon: {
    width: 48,
    height: 48,
  },
  trophyGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trophyShape: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  trophyEmoji: {
    fontSize: 36,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
