import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Card } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/colors';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { StrengthIcon, FireIcon, ProteinIcon } from '../../components/CalculatorIcons';

type CalculatorsScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Calculators'
>;

interface Props {
  navigation: CalculatorsScreenNavigationProp;
}

export const CalculatorsScreen: React.FC<Props> = ({ navigation }) => {
  const calculators = [
    {
      title: '1-Rep Max',
      description: 'Calculate your one-rep maximum',
      IconComponent: StrengthIcon,
      screen: 'OneRepMax' as const,
    },
    {
      title: 'TDEE',
      description: 'Total Daily Energy Expenditure',
      IconComponent: FireIcon,
      screen: 'TDEE' as const,
    },
    {
      title: 'Protein',
      description: 'Daily protein requirements',
      IconComponent: ProteinIcon,
      screen: 'Protein' as const,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Fitness Calculators</Text>
        <Text style={styles.subtitle}>Choose a calculator to get started</Text>

        {calculators.map((calc) => (
          <TouchableOpacity
            key={calc.screen}
            onPress={() => navigation.navigate(calc.screen)}
          >
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <calc.IconComponent color={COLORS.primary} size={28} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.cardTitle}>{calc.title}</Text>
                  <Text style={styles.cardDescription}>{calc.description}</Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 24,
  },
  card: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 28,
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  arrow: {
    fontSize: 24,
    color: COLORS.textLight,
  },
});
