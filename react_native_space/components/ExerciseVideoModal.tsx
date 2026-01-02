import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { IconButton, Text, ActivityIndicator } from 'react-native-paper';
import { Video, ResizeMode } from 'expo-av';
import { API_BASE_URL } from '../src/constants/api';

interface ExerciseVideoModalProps {
  visible: boolean;
  videoUrl: string | null;
  exerciseName: string;
  onClose: () => void;
}

const { width: screenWidth } = Dimensions.get('window');
const VIDEO_WIDTH = Math.min(screenWidth * 0.85, 500);
const VIDEO_HEIGHT = VIDEO_WIDTH * 0.75; // 4:3 aspect ratio

export function ExerciseVideoModal({
  visible,
  videoUrl,
  exerciseName,
  onClose,
}: ExerciseVideoModalProps) {
  const videoRef = useRef<Video>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setIsLoading(true);
      setError(null);
    }
  }, [visible]);

  if (!videoUrl) {
    return null;
  }

  const fullVideoUrl = videoUrl.startsWith('http')
    ? videoUrl
    : `${API_BASE_URL}${videoUrl}`;

  console.log('[ExerciseVideoModal] Platform:', Platform.OS);
  console.log('[ExerciseVideoModal] Video URL:', videoUrl);
  console.log('[ExerciseVideoModal] Full URL:', fullVideoUrl);

  // Render HTML5 video for web
  const renderWebVideo = () => {
    if (Platform.OS !== 'web') return null;

    return (
      <div
        style={{
          width: VIDEO_WIDTH,
          height: VIDEO_HEIGHT,
          backgroundColor: '#000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <video
          src={fullVideoUrl}
          controls
          autoPlay
          loop
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
          onLoadStart={() => {
            console.log('[ExerciseVideoModal] Web video loading...');
            setIsLoading(true);
          }}
          onLoadedData={() => {
            console.log('[ExerciseVideoModal] Web video loaded');
            setIsLoading(false);
          }}
          onError={(e) => {
            console.error('[ExerciseVideoModal] Web video error:', e);
            setError('Failed to load video');
            setIsLoading(false);
          }}
        />
      </div>
    );
  };

  // Render native Video for mobile
  const renderNativeVideo = () => {
    if (Platform.OS === 'web') return null;

    return (
      <Video
        ref={videoRef}
        source={{ uri: fullVideoUrl }}
        style={styles.video}
        resizeMode={ResizeMode.CONTAIN}
        isLooping
        shouldPlay
        useNativeControls
        onLoad={() => {
          console.log('[ExerciseVideoModal] Native video loaded');
          setIsLoading(false);
        }}
        onError={(err) => {
          console.error('[ExerciseVideoModal] Native video error:', err);
          setError('Failed to load video');
          setIsLoading(false);
        }}
      />
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
          style={styles.contentContainer}
        >
          <View style={styles.videoContainer}>
            {/* Header with exercise name and close button */}
            <View style={styles.header}>
              <Text style={styles.exerciseName} numberOfLines={1}>
                {exerciseName}
              </Text>
              <IconButton
                icon="close"
                size={24}
                iconColor="#fff"
                onPress={onClose}
                style={styles.closeButton}
              />
            </View>

            {/* Video player */}
            <View style={styles.videoWrapper}>
              {error ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : (
                <>
                  {Platform.OS === 'web' ? renderWebVideo() : renderNativeVideo()}
                  {isLoading && (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="large" color="#fff" />
                      <Text style={styles.loadingText}>Loading video...</Text>
                    </View>
                  )}
                </>
              )}
            </View>

            {/* Tap anywhere message */}
            <Text style={styles.tapHint}>Tap outside to close</Text>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    width: VIDEO_WIDTH,
  },
  videoContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
      },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 4,
    paddingVertical: 8,
    backgroundColor: '#2a2a2a',
  },
  exerciseName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  closeButton: {
    margin: 0,
  },
  videoWrapper: {
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#fff',
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 14,
    textAlign: 'center',
  },
  tapHint: {
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
    paddingVertical: 12,
  },
});
