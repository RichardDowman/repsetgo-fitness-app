import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Modal, ScrollView, FlatList, TouchableOpacity, TextInput as RNTextInput } from 'react-native';
import { Text, Button, RadioButton, IconButton } from 'react-native-paper';
import { COLORS } from '../constants/colors';
import { searchExercises, ExerciseData } from '../data/exercises';

interface ExerciseModifierModalProps {
  visible: boolean;
  onDismiss: () => void;
  onApply: (modifierType: 'dropset' | 'superset', config: any) => void;
  availableExercises?: Array<{ name: string; category: string }>;
}

export const ExerciseModifierModal: React.FC<ExerciseModifierModalProps> = ({
  visible,
  onDismiss,
  onApply,
  availableExercises = [],
}) => {
  const [modifierType, setModifierType] = useState<'dropset' | 'superset'>('dropset');
  const [dropsetCount, setDropsetCount] = useState('3');
  const [supersetExercise, setSupersetExercise] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredExercises, setFilteredExercises] = useState<ExerciseData[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (searchQuery.trim()) {
      const results = searchExercises(searchQuery);
      setFilteredExercises(results.slice(0, 10));
    } else {
      const suggested = availableExercises.slice(0, 10);
      const remaining = searchExercises('').slice(0, 10);
      setFilteredExercises([...suggested, ...remaining]);
    }
  }, [searchQuery, availableExercises]);

  const handleApply = () => {
    if (modifierType === 'dropset') {
      const count = parseInt(dropsetCount) || 3;
      if (count >= 2 && count <= 5) {
        onApply('dropset', { count });
        onDismiss();
      }
    } else {
      if (supersetExercise.trim()) {
        onApply('superset', { pairWith: supersetExercise });
        onDismiss();
      }
    }
  };

  const resetAndClose = () => {
    setModifierType('dropset');
    setDropsetCount('3');
    setSupersetExercise('');
    setSearchQuery('');
    setShowSuggestions(false);
    onDismiss();
  };

  const handleExerciseSelect = (exerciseName: string) => {
    setSupersetExercise(exerciseName);
    setSearchQuery(exerciseName);
    setShowSuggestions(false);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={resetAndClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Exercise Modifier</Text>
            <IconButton icon="close" size={24} onPress={resetAndClose} />
          </View>

          <ScrollView style={styles.scrollContent}>
            {/* Modifier Type Selection */}
            <Text style={styles.sectionTitle}>Select Modifier Type</Text>
            <RadioButton.Group
              onValueChange={(value) => setModifierType(value as 'dropset' | 'superset')}
              value={modifierType}
            >
              <View style={styles.radioItem}>
                <RadioButton.Item
                  label="Drop Set"
                  value="dropset"
                  labelStyle={styles.radioLabel}
                  style={styles.radioButtonItem}
                />
                <Text style={styles.radioDescriptionCompact}>
                  Multiple sets with decreasing weight, no rest
                </Text>
              </View>

              <View style={styles.radioItem}>
                <RadioButton.Item
                  label="Superset"
                  value="superset"
                  labelStyle={styles.radioLabel}
                  style={styles.radioButtonItem}
                />
                <Text style={styles.radioDescriptionCompact}>
                  Pair with another exercise, alternate sets
                </Text>
              </View>
            </RadioButton.Group>

            {/* Dropset Configuration */}
            {modifierType === 'dropset' && (
              <View style={styles.configSection}>
                <Text style={styles.configLabel}>Number of Drop Sets</Text>
                <View style={styles.dropsetButtons}>
                  {['2', '3', '4', '5'].map((num) => (
                    <Button
                      key={num}
                      mode={dropsetCount === num ? 'contained' : 'outlined'}
                      onPress={() => setDropsetCount(num)}
                      style={styles.dropsetButton}
                      buttonColor={dropsetCount === num ? COLORS.primary : undefined}
                    >
                      {num}
                    </Button>
                  ))}
                </View>
                <Text style={styles.hint}>
                  This will create {dropsetCount} consecutive sets for this exercise
                </Text>
              </View>
            )}

            {/* Superset Configuration */}
            {modifierType === 'superset' && (
              <View style={styles.configSection}>
                <Text style={styles.configLabel}>Pair With Exercise</Text>
                
                {/* Show selected exercise OR search input, not both */}
                {supersetExercise && !showSuggestions ? (
                  <View style={styles.selectedExercise}>
                    <Text style={styles.selectedExerciseText}>{supersetExercise}</Text>
                    <IconButton
                      icon="close-circle"
                      size={20}
                      iconColor={COLORS.textLight}
                      onPress={() => {
                        setSupersetExercise('');
                        setSearchQuery('');
                        setShowSuggestions(true);
                      }}
                    />
                  </View>
                ) : (
                  <>
                    <RNTextInput
                      value={searchQuery}
                      onChangeText={(text) => {
                        setSearchQuery(text);
                        setShowSuggestions(true);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      placeholder="Search or type exercise name..."
                      placeholderTextColor={COLORS.textLight}
                      style={styles.searchInput}
                    />
                    {showSuggestions && (
                      <View style={styles.suggestionsContainer}>
                        <FlatList
                          data={filteredExercises}
                          keyExtractor={(item, index) => `${item.name}-${index}`}
                          renderItem={({ item }) => (
                            <TouchableOpacity
                              style={styles.suggestionItem}
                              onPress={() => handleExerciseSelect(item.name)}
                            >
                              <Text style={styles.suggestionName}>{item.name}</Text>
                              <Text style={styles.suggestionCategory}>{item.category}</Text>
                            </TouchableOpacity>
                          )}
                          style={styles.suggestionsList}
                          nestedScrollEnabled
                          ListEmptyComponent={
                            searchQuery.trim() ? (
                              <TouchableOpacity
                                style={styles.suggestionItem}
                                onPress={() => handleExerciseSelect(searchQuery.trim())}
                              >
                                <Text style={styles.customExerciseText}>
                                  Use "{searchQuery}" as custom exercise
                                </Text>
                              </TouchableOpacity>
                            ) : null
                          }
                        />
                      </View>
                    )}
                  </>
                )}
                
                <Text style={styles.hint}>
                  The selected exercise will be grouped with this one
                </Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Button mode="outlined" onPress={resetAndClose} style={styles.footerButton}>
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleApply}
              style={styles.footerButton}
              buttonColor={COLORS.primary}
              disabled={
                modifierType === 'dropset'
                  ? !dropsetCount || parseInt(dropsetCount) < 2
                  : !supersetExercise.trim()
              }
            >
              Apply
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    zIndex: 9999,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    zIndex: 10000,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  scrollContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  radioItem: {
    marginBottom: 12,
  },
  radioButtonItem: {
    paddingLeft: 0,
    paddingVertical: 8,
  },
  radioLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  radioDescriptionCompact: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 0,
    marginTop: 4,
    marginBottom: 4,
    paddingLeft: 56,
    lineHeight: 16,
  },
  configSection: {
    marginTop: 24,
  },
  configLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  dropsetButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  dropsetButton: {
    flex: 1,
  },
  searchInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  suggestionsContainer: {
    maxHeight: 200,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 4,
  },
  suggestionCategory: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  customExerciseText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  selectedExercise: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  selectedExerciseText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    flex: 1,
  },
  hint: {
    fontSize: 12,
    color: COLORS.textLight,
    fontStyle: 'italic',
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerButton: {
    flex: 1,
  },
});
