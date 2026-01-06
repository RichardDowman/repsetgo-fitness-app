import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Text, FAB } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { ProgressPhotoUpload } from '../../components/progress/ProgressPhotoUpload';
import { AddMeasurementModal } from '../../components/progress/AddMeasurementModal';

interface Measurement {
  id: string;
  date: string;
  weight?: number;
  height?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  left_arm?: number;
  right_arm?: number;
  shoulders?: number;
  left_thigh?: number;
  right_thigh?: number;
  left_calf?: number;
  right_calf?: number;
  body_fat_percentage?: number;
  notes?: string;
  progress_photo_url?: string;
}

export const BodyMeasurementsScreen: React.FC = () => {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadMeasurements();
    }, [])
  );

  const loadMeasurements = async () => {
    try {
      setLoading(true);
      const data = await apiService.getBodyMeasurements();
      // Attach progress photo to each measurement
      const enrichedData = await Promise.all(
        data.map(async (m: any) => {
          try {
            const photos = await apiService.getProgressPhotos(m.id);
            return {
              ...m,
              progress_photo_url: photos.length > 0 ? photos[0].photo_url : null,
            };
          } catch {
            return { ...m, progress_photo_url: null };
          }
        })
      );
      setMeasurements(enrichedData);
    } catch (error) {
      console.error('Failed to load measurements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpdated = (measurementId: string, photoUrl: string) => {
    setMeasurements((prev) =>
      prev.map((m) =>
        m.id === measurementId ? { ...m, progress_photo_url: photoUrl } : m
      )
    );
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getPreviewText = (m: Measurement) => {
    const parts: string[] = [];
    if (m.weight) parts.push(`${m.weight}kg`);
    if (m.body_fat_percentage) parts.push(`${m.body_fat_percentage}% BF`);
    if (m.chest) parts.push(`Chest: ${m.chest}cm`);
    return parts.length > 0 ? parts.join(' • ') : 'Tap to view details';
  };

  const renderMeasurementCard = (m: Measurement) => {
    const isExpanded = expandedId === m.id;
    const date = new Date(m.date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    return (
      <View key={m.id} style={styles.card}>
        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => toggleExpand(m.id)}
          activeOpacity={0.7}
        >
          {/* Progress Photo */}
          <ProgressPhotoUpload
            photoUrl={m.progress_photo_url}
            measurementId={m.id}
            onPhotoUpdated={(url) => handlePhotoUpdated(m.id, url)}
            size={80}
          />

          {/* Collapsed Content */}
          <View style={styles.cardContent}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardDate}>{date}</Text>
              <Icon
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={24}
                color={COLORS.textSecondary}
              />
            </View>
            {!isExpanded && (
              <Text style={styles.cardPreview} numberOfLines={1}>
                {getPreviewText(m)}
              </Text>
            )}
          </View>
        </TouchableOpacity>

        {/* Expanded Content */}
        {isExpanded && (
          <View style={styles.expandedContent}>
            {m.weight && (
              <View style={styles.measurementRow}>
                <Icon name="weight" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Weight:</Text>
                <Text style={styles.measurementValue}>{m.weight} kg</Text>
              </View>
            )}
            {m.height && (
              <View style={styles.measurementRow}>
                <Icon name="human-male-height" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Height:</Text>
                <Text style={styles.measurementValue}>{m.height} cm</Text>
              </View>
            )}
            {m.body_fat_percentage && (
              <View style={styles.measurementRow}>
                <Icon name="percent" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Body Fat:</Text>
                <Text style={styles.measurementValue}>{m.body_fat_percentage}%</Text>
              </View>
            )}
            {m.chest && (
              <View style={styles.measurementRow}>
                <Icon name="human-male" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Chest:</Text>
                <Text style={styles.measurementValue}>{m.chest} cm</Text>
              </View>
            )}
            {m.waist && (
              <View style={styles.measurementRow}>
                <Icon name="human" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Waist:</Text>
                <Text style={styles.measurementValue}>{m.waist} cm</Text>
              </View>
            )}
            {m.hips && (
              <View style={styles.measurementRow}>
                <Icon name="human" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Hips:</Text>
                <Text style={styles.measurementValue}>{m.hips} cm</Text>
              </View>
            )}
            {m.shoulders && (
              <View style={styles.measurementRow}>
                <Icon name="human-handsup" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Shoulders:</Text>
                <Text style={styles.measurementValue}>{m.shoulders} cm</Text>
              </View>
            )}
            {m.left_arm && (
              <View style={styles.measurementRow}>
                <Icon name="arm-flex" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Left Arm:</Text>
                <Text style={styles.measurementValue}>{m.left_arm} cm</Text>
              </View>
            )}
            {m.right_arm && (
              <View style={styles.measurementRow}>
                <Icon name="arm-flex" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Right Arm:</Text>
                <Text style={styles.measurementValue}>{m.right_arm} cm</Text>
              </View>
            )}
            {m.left_thigh && (
              <View style={styles.measurementRow}>
                <Icon name="human-male" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Left Thigh:</Text>
                <Text style={styles.measurementValue}>{m.left_thigh} cm</Text>
              </View>
            )}
            {m.right_thigh && (
              <View style={styles.measurementRow}>
                <Icon name="human-male" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Right Thigh:</Text>
                <Text style={styles.measurementValue}>{m.right_thigh} cm</Text>
              </View>
            )}
            {m.left_calf && (
              <View style={styles.measurementRow}>
                <Icon name="foot-print" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Left Calf:</Text>
                <Text style={styles.measurementValue}>{m.left_calf} cm</Text>
              </View>
            )}
            {m.right_calf && (
              <View style={styles.measurementRow}>
                <Icon name="foot-print" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Right Calf:</Text>
                <Text style={styles.measurementValue}>{m.right_calf} cm</Text>
              </View>
            )}
            {m.notes && (
              <View style={[styles.measurementRow, styles.notesRow]}>
                <Icon name="note-text" size={20} color={COLORS.primary} />
                <Text style={styles.measurementLabel}>Notes:</Text>
                <Text style={[styles.measurementValue, styles.notesText]}>
                  {m.notes}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Body Tracking</Text>
        <Text style={styles.subtitle}>
          Track your measurements and progress photos
        </Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {measurements.length === 0 && !loading ? (
          <View style={styles.emptyState}>
            <Icon name="ruler" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>No Measurements Yet</Text>
            <Text style={styles.emptyText}>
              Start tracking your body measurements and progress photos
            </Text>
          </View>
        ) : (
          measurements.map(renderMeasurementCard)
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        color={COLORS.white}
        onPress={() => setModalVisible(true)}
      />

      <AddMeasurementModal
        visible={modalVisible}
        onDismiss={() => setModalVisible(false)}
        onSuccess={() => {
          setModalVisible(false);
          loadMeasurements();
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  cardContent: {
    flex: 1,
    marginLeft: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  cardPreview: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  expandedContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  measurementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  measurementLabel: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 8,
    flex: 1,
  },
  measurementValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  notesRow: {
    alignItems: 'flex-start',
  },
  notesText: {
    flex: 2,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.accent,
  },
});
