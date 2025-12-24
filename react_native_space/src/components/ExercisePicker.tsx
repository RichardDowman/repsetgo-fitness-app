import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput as RNTextInput,
} from 'react-native';
import { Text, IconButton, Chip } from 'react-native-paper';
import { COLORS } from '../constants/colors';
import { searchExercises, ExerciseData } from '../data/exercises';

interface ExercisePickerProps {
  value: string;
  onChange: (name: string) => void;
  suggestedExercises?: ExerciseData[];
  placeholder?: string;
}

export const ExercisePicker: React.FC<ExercisePickerProps> = ({
  value,
  onChange,
  suggestedExercises = [],
  placeholder = 'Exercise Name',
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredExercises, setFilteredExercises] = useState<ExerciseData[]>([]);

  useEffect(() => {
    if (searchQuery.trim()) {
      setFilteredExercises(searchExercises(searchQuery));
    } else {
      // Show suggested exercises first, then all exercises
      const suggested = suggestedExercises.slice(0, 10);
      const remaining = searchExercises('').filter(
        ex => !suggested.find(s => s.name === ex.name)
      ).slice(0, 20);
      setFilteredExercises([...suggested, ...remaining]);
    }
  }, [searchQuery, suggestedExercises]);

  const handleSelect = (exerciseName: string) => {
    onChange(exerciseName);
    setIsModalVisible(false);
    setSearchQuery('');
  };

  const handleCustomName = () => {
    if (searchQuery.trim()) {
      onChange(searchQuery.trim());
      setIsModalVisible(false);
      setSearchQuery('');
    }
  };

  return (
    <>
      <TouchableOpacity
        style={styles.inputContainer}
        onPress={() => setIsModalVisible(true)}
      >
        <Text
          style={[
            styles.inputText,
            !value && styles.placeholderText,
          ]}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>
        <IconButton
          icon="chevron-down"
          size={20}
          iconColor={COLORS.textLight}
          style={styles.iconButton}
        />
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Exercise</Text>
              <IconButton
                icon="close"
                size={24}
                iconColor={COLORS.text}
                onPress={() => {
                  setIsModalVisible(false);
                  setSearchQuery('');
                }}
              />
            </View>

            <View style={styles.searchContainer}>
              <RNTextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search exercises or enter custom name..."
                placeholderTextColor={COLORS.textLight}
                style={styles.searchInput}
                autoFocus
              />
            </View>

            {searchQuery.trim() && (
              <TouchableOpacity
                style={styles.customNameButton}
                onPress={handleCustomName}
              >
                <Text style={styles.customNameText}>
                  Use "{searchQuery}" as custom exercise
                </Text>
              </TouchableOpacity>
            )}

            <FlatList
              data={filteredExercises}
              keyExtractor={(item, index) => `${item.name}-${index}`}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.exerciseItem}
                  onPress={() => handleSelect(item.name)}
                >
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{item.name}</Text>
                    <Chip
                      style={styles.categoryChip}
                      textStyle={styles.categoryChipText}
                    >
                      {item.category}
                    </Chip>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No exercises found</Text>
                  {searchQuery.trim() && (
                    <Text style={styles.emptySubtext}>
                      Tap above to use "{searchQuery}" as custom name
                    </Text>
                  )}
                </View>
              }
              style={styles.exerciseList}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 4,
    minHeight: 56,
  },
  inputText: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  placeholderText: {
    color: COLORS.textLight,
    fontWeight: 'normal',
  },
  iconButton: {
    margin: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  searchContainer: {
    padding: 16,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  customNameButton: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.accent,
    borderRadius: 8,
  },
  customNameText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    textAlign: 'center',
  },
  exerciseList: {
    flex: 1,
  },
  exerciseItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  exerciseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exerciseName: {
    fontSize: 16,
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  categoryChip: {
    backgroundColor: COLORS.background,
    height: 28,
  },
  categoryChipText: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
  },
});