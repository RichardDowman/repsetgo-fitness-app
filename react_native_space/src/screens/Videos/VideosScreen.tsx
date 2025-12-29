import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Image,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { Text, Card, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { Video } from '../../types';
import { useFocusEffect } from '@react-navigation/native';

export const VideosScreen: React.FC = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadVideos();
    }, [])
  );

  const loadVideos = async () => {
    try {
      const data = await apiService.getVideos();
      // Ensure data is an array
      const videosArray = Array.isArray(data) ? data : [];
      // Sort by date, newest first
      const sorted = videosArray.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setVideos(sorted);
    } catch (error) {
      console.error('Error loading videos:', error);
      Alert.alert('Error', 'Failed to load videos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadVideos();
  };

  const handlePlayVideo = async (video: Video) => {
    try {
      const canOpen = await Linking.canOpenURL(video.video_url);
      if (canOpen) {
        await Linking.openURL(video.video_url);
      } else {
        Alert.alert('Error', 'Cannot open video URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open video');
    }
  };

  const renderVideo = ({ item }: { item: Video }) => {
    return (
      <TouchableOpacity onPress={() => handlePlayVideo(item)}>
        <Card style={styles.card}>
          {item.thumbnail_url ? (
            <Card.Cover
              source={{ uri: item.thumbnail_url }}
              style={styles.thumbnail}
            />
          ) : (
            <View style={styles.placeholderThumbnail}>
              <View style={styles.playIconContainer}>
                {/* Play icon in placeholder */}
                <View style={styles.playButton}>
                  <View style={styles.playTriangle} />
                </View>
              </View>
            </View>
          )}
          <Card.Content style={styles.cardContent}>
            <Text style={styles.videoTitle}>{item.title}</Text>
            <Text style={styles.videoDescription} numberOfLines={2}>
              {item.description}
            </Text>
            <Text style={styles.videoDate}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </Card.Content>
        </Card>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={videos}
        renderItem={renderVideo}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No videos yet</Text>
            <Text style={styles.emptySubtext}>
              Your PT will upload workout videos here
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  thumbnail: {
    height: 200,
  },
  placeholderThumbnail: {
    height: 200,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playTriangle: {
    width: 0,
    height: 0,
    marginLeft: 4,
    borderLeftWidth: 20,
    borderRightWidth: 0,
    borderTopWidth: 12,
    borderBottomWidth: 12,
    borderLeftColor: COLORS.white,
    borderRightColor: 'transparent',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  cardContent: {
    paddingTop: 12,
  },
  videoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  videoDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  videoDate: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
  },
});
