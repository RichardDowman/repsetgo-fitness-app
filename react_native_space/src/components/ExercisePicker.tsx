import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput as RNTextInput,
  ScrollView,
} from 'react-native';
import { Text, IconButton, Chip } from 'react-native-paper';
import { COLORS } from '../constants/colors';
import { apiService } from '../services/api';
import { formatTag } from '../utils/formatters';

type ExerciseType = 'RESISTANCE' | 'CARDIO' | 'STRETCHING';

interface Exercise {
  id: string;
  name: string;
  type: ExerciseType;
  category?: string;
  muscle_group?: string;
}

interface ExercisePickerProps {
  value: string;
  onChange: (name: string, type?: ExerciseType) => void;
  placeholder?: string;
}

export const ExercisePicker: React.FC<ExercisePickerProps> = ({
  value,
  onChange,
  placeholder = 'Exercise Name',
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [selectedType, setSelectedType] = useState<ExerciseType>('RESISTANCE');
  const [loading, setLoading] = useState(false);

  // Fetch exercises when modal opens or type changes
  useEffect(() => {
    if (isModalVisible) {
      fetchExercises();
    }
  }, [isModalVisible, selectedType]);

  // Filter exercises based on search query
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = exercises.filter(ex =>
        ex.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredExercises(filtered);
    } else {
      setFilteredExercises(exercises);
    }
  }, [searchQuery, exercises]);

  const fetchExercises = async () => {
    try {
      setLoading(true);
      const data = await apiService.getExercises(selectedType);
      setExercises(data);
      setFilteredExercises(data);
    } catch (error) {
      console.error('Error fetching exercises:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (exercise: Exercise) => {
    onChange(exercise.name, exercise.type);
    setIsModalVisible(false);
    setSearchQuery('');
  };

  const handleCustomName = () => {
    if (searchQuery.trim()) {
      onChange(searchQuery.trim(), selectedType);
      setIsModalVisible(false);
      setSearchQuery('');
    }
  };

  const renderTypeTab = (type: ExerciseType, label: string) => (
    <TouchableOpacity
      style={[
        styles.typeTab,
        selectedType === type && styles.typeTabActive,
      ]}
      onPress={() => setSelectedType(type)}
    >
      <Text
        style={[
          styles.typeTabText,
          selectedType === type && styles.typeTabTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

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

            {/* Exercise Type Tabs */}
            <View style={styles.typeTabsContainer}>
              {renderTypeTab('RESISTANCE', 'Resistance')}
              {renderTypeTab('CARDIO', 'Cardio')}
              {renderTypeTab('STRETCHING', 'Stretching')}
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
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.exerciseItem}
                  onPress={() => handleSelect(item)}
                >
                  <View style={styles.exerciseInfo}>
                    <View style={styles.exerciseTextContainer}>
                      <Text style={styles.exerciseName}>{item.name}</Text>
                      {item.muscle_group && (
                        <Text style={styles.muscleGroup}>{formatTag(item.muscle_group)}</Text>
                      )}
                    </View>
                    {item.category && (
                      <Chip
                        style={styles.categoryChip}
                        textStyle={styles.categoryChipText}
                      >
                        {formatTag(item.category)}
                      </Chip>
                    )}
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  {loading ? (
                    <Text style={styles.emptyText}>Loading...</Text>
                  ) : (
                    <>
                      <Text style={styles.emptyText}>No exercises found</Text>
                      {searchQuery.trim() && (
                        <Text style={styles.emptySubtext}>
                          Tap above to use "{searchQuery}" as custom name
                        </Text>
                      )}
                    </>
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
    paddingBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  typeTabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  typeTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  typeTabActive: {
    backgroundColor: COLORS.primary,
  },
  typeTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  typeTabTextActive: {
    color: COLORS.white,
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
  exerciseTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 2,
  },
  muscleGroup: {
    fontSize: 13,
    color: COLORS.textLight,
    textTransform: 'capitalize',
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