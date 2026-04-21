import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { HapticButton } from '../components/HapticButton';

type Facing = 'user' | 'environment';

export function CameraScreen() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [active, setActive] = useState(false);
  const [facing, setFacing] = useState<Facing>('user');
  const [error, setError] = useState<string | null>(null);
  const [lastShot, setLastShot] = useState<{ uri: string; w: number; h: number } | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  }, []);

  const start = useCallback(
    async (mode: Facing) => {
      setError(null);
      stop();
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('This browser does not support getUserMedia.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setActive(true);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Failed to start camera';
        setError(msg);
        setActive(false);
      }
    },
    [stop]
  );

  const flip = async () => {
    const next: Facing = facing === 'user' ? 'environment' : 'user';
    setFacing(next);
    await start(next);
  };

  const capture = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) {
      setError('Camera not ready yet.');
      return;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const uri = canvas.toDataURL('image/jpeg', 0.85);
    setLastShot({ uri, w: canvas.width, h: canvas.height });
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  useEffect(() => () => stop(), [stop]);

  return (
    <View style={styles.container}>
      <View style={styles.previewWrap}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            backgroundColor: '#000',
            display: 'block',
          }}
        />
        <canvas ref={canvasRef} style={{ display: 'none' }} />
        {!active && (
          <View style={styles.overlay} pointerEvents="none">
            <Text style={styles.overlayText}>
              {error ? error : 'Camera is off. Press Start to enable.'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.controls}>
        {active ? (
          <>
            <HapticButton
              label={`Flip (${facing})`}
              onPress={flip}
              style={Haptics.ImpactFeedbackStyle.Light}
            />
            <HapticButton
              label="Capture"
              onPress={capture}
              style={Haptics.ImpactFeedbackStyle.Heavy}
            />
            <HapticButton
              label="Stop"
              onPress={stop}
              style={Haptics.ImpactFeedbackStyle.Light}
            />
          </>
        ) : (
          <HapticButton label="Start camera" onPress={() => start(facing)} />
        )}
      </View>

      {lastShot && (
        <View style={styles.thumbWrap}>
          <Text style={styles.meta}>
            Last shot · {lastShot.w}×{lastShot.h} · {Platform.OS}
          </Text>
          <img
            src={lastShot.uri}
            alt="last capture"
            style={{
              width: 120,
              height: 160,
              borderRadius: 8,
              objectFit: 'cover',
              marginTop: 6,
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  previewWrap: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
    overflow: 'hidden',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  overlayText: {
    color: '#f87171',
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 12,
    borderRadius: 8,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: '#0f172a',
    gap: 8,
  },
  thumbWrap: { padding: 12, backgroundColor: '#0f172a', alignItems: 'center' },
  meta: { color: '#94a3b8', fontSize: 12 },
});
