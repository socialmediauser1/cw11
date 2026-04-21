import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { HapticButton } from '../components/HapticButton';
import type { CaptureResult } from '../types';

export function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [lastShot, setLastShot] = useState<CaptureResult | null>(null);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.info}>Loading camera…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.info}>
          Camera access is needed to demo live preview and capture.
        </Text>
        <HapticButton label="Grant camera permission" onPress={requestPermission} />
      </View>
    );
  }

  const handleCapture = async () => {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.6 });
    if (photo) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setLastShot({ uri: photo.uri, width: photo.width, height: photo.height });
    }
  };

  const handleFlip = () => {
    setFacing((prev) => (prev === 'back' ? 'front' : 'back'));
  };

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.preview} facing={facing} />
      <View style={styles.controls}>
        <HapticButton
          label={`Flip (${facing})`}
          onPress={handleFlip}
          style={Haptics.ImpactFeedbackStyle.Light}
        />
        <HapticButton
          label="Capture"
          onPress={handleCapture}
          style={Haptics.ImpactFeedbackStyle.Heavy}
        />
      </View>
      {lastShot && (
        <View style={styles.thumbWrap}>
          <Text style={styles.meta}>
            Last shot · {lastShot.width}×{lastShot.height} · {Platform.OS}
          </Text>
          <Image source={{ uri: lastShot.uri }} style={styles.thumb} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: '#0f172a',
  },
  info: { color: '#e2e8f0', fontSize: 16, textAlign: 'center' },
  preview: { flex: 1 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: '#0f172a',
  },
  thumbWrap: { padding: 12, backgroundColor: '#0f172a', alignItems: 'center' },
  thumb: { width: 120, height: 160, borderRadius: 8, marginTop: 6 },
  meta: { color: '#94a3b8', fontSize: 12 },
});
