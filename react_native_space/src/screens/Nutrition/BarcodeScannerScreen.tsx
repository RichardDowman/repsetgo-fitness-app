import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import {
  Text,
  Button,
  ActivityIndicator,
  IconButton,
  Surface,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';

const { width, height } = Dimensions.get('window');

export default function BarcodeScannerScreen({ navigation }: any) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    const { status } = await BarCodeScanner.requestPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const handleBarCodeScanned = async ({ type, data }: any) => {
    setScanned(true);
    setLoading(true);

    try {
      const foodData = await apiService.lookupByBarcode(data);
      
      // Navigate to Add Meal screen with pre-filled food data
      navigation.navigate('AddMeal', {
        scannedFood: {
          id: foodData.id,
          name: foodData.name,
          brand: foodData.brand,
          servingSize: foodData.servingSize,
          calories: foodData.nutritionPer100g.calories,
          protein: foodData.nutritionPer100g.protein,
          carbs: foodData.nutritionPer100g.carbs,
          fats: foodData.nutritionPer100g.fats,
        },
      });
    } catch (error: any) {
      setScanned(false);
      setLoading(false);
      
      if (error.response?.status === 404) {
        Alert.alert(
          'Product Not Found',
          'This barcode is not in our database. Try searching manually.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Search Manually',
              onPress: () => navigation.replace('AddMeal'),
            },
          ]
        );
      } else {
        Alert.alert(
          'Error',
          'Failed to lookup barcode. Please try again.',
          [
            { text: 'OK', onPress: () => setScanned(false) },
          ]
        );
      }
    }
  };

  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text variant="headlineSmall" style={styles.permissionTitle}>
            Camera Permission Required
          </Text>
          <Text variant="bodyMedium" style={styles.permissionText}>
            Please grant camera access to scan food barcodes.
          </Text>
          <Button
            mode="contained"
            onPress={requestCameraPermission}
            style={styles.permissionButton}
          >
            Grant Permission
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.scannerContainer}>
        {/* Close Button */}
        <IconButton
          icon="close"
          size={28}
          iconColor="#FFFFFF"
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
        />

        {/* Barcode Scanner */}
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Scanner Overlay */}
        <View style={styles.overlay}>
          <View style={styles.topOverlay} />
          <View style={styles.middleRow}>
            <View style={styles.sideOverlay} />
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <View style={styles.sideOverlay} />
          </View>
          <View style={styles.bottomOverlay}>
            <Surface style={styles.instructionCard}>
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                  <Text variant="bodyMedium" style={styles.loadingText}>
                    Looking up product...
                  </Text>
                </View>
              ) : (
                <>
                  <Text variant="titleMedium" style={styles.instructionTitle}>
                    Scan Food Barcode
                  </Text>
                  <Text variant="bodySmall" style={styles.instructionText}>
                    Position the barcode within the frame
                  </Text>
                </>
              )}
            </Surface>
            
            {scanned && !loading && (
              <Button
                mode="contained"
                onPress={() => setScanned(false)}
                style={styles.rescanButton}
              >
                Tap to Scan Again
              </Button>
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const FRAME_SIZE = width * 0.7;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scannerContainer: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  middleRow: {
    flexDirection: 'row',
    height: FRAME_SIZE,
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  scanFrame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FFFFFF',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  instructionCard: {
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    width: '100%',
  },
  instructionTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1A1A2E',
  },
  instructionText: {
    color: '#666',
    textAlign: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    marginLeft: 12,
    color: '#666',
  },
  rescanButton: {
    marginTop: 16,
    width: '100%',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F5F7FA',
  },
  permissionTitle: {
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    color: '#1A1A2E',
  },
  permissionText: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 24,
  },
  permissionButton: {
    marginTop: 8,
  },
});
