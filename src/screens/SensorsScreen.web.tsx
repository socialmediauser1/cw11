import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { HapticButton } from '../components/HapticButton';
import type { SensorReading } from '../types';

const BALL_SIZE = 56;
const TILT_GAIN = 8;

type Source = 'devicemotion' | 'pointer' | 'idle';

interface IOSDeviceMotionEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function SensorsScreen() {
  const [reading, setReading] = useState<SensorReading>({ x: 0, y: 0, z: 0 });
  const [source, setSource] = useState<Source>('idle');
  const [error, setError] = useState<string | null>(null);
  const [arena, setArena] = useState({ w: 0, h: 0 });
  const arenaRef = useRef<View>(null);

  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const moveTo = useCallback(
    (rawX: number, rawY: number) => {
      const maxX = Math.max(0, arena.w / 2 - BALL_SIZE / 2);
      const maxY = Math.max(0, arena.h / 2 - BALL_SIZE / 2);
      const nx = clamp(rawX, -maxX, maxX);
      const ny = clamp(rawY, -maxY, maxY);
      Animated.spring(translateX, {
        toValue: nx,
        useNativeDriver: true,
        friction: 6,
        tension: 80,
      }).start();
      Animated.spring(translateY, {
        toValue: ny,
        useNativeDriver: true,
        friction: 6,
        tension: 80,
      }).start();
    },
    [arena.w, arena.h, translateX, translateY]
  );

  const startMotion = async () => {
    setError(null);
    if (typeof DeviceMotionEvent === 'undefined') {
      setError('DeviceMotionEvent is not available in this browser.');
      return;
    }
    const ctor = DeviceMotionEvent as unknown as IOSDeviceMotionEvent;
    if (typeof ctor.requestPermission === 'function') {
      try {
        const result = await ctor.requestPermission();
        if (result !== 'granted') {
          setError('Motion permission denied.');
          return;
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Permission request failed.');
        return;
      }
    }

    const handler = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity ?? e.acceleration;
      if (!acc || acc.x == null || acc.y == null) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      setReading({ x, y, z });
      moveTo(x * TILT_GAIN, -y * TILT_GAIN);
    };
    window.addEventListener('devicemotion', handler);
    setSource('devicemotion');
    motionCleanupRef.current = () =>
      window.removeEventListener('devicemotion', handler);
  };

  const motionCleanupRef = useRef<(() => void) | null>(null);
  const pointerCleanupRef = useRef<(() => void) | null>(null);

  const startPointerFallback = () => {
    setError(null);
    const node = arenaRef.current as unknown as HTMLElement | null;
    if (!node) return;
    const handler = (e: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      setReading({ x: dx / 30, y: -dy / 30, z: 1 });
      moveTo(dx, dy);
    };
    node.addEventListener('pointermove', handler);
    setSource('pointer');
    pointerCleanupRef.current = () =>
      node.removeEventListener('pointermove', handler);
  };

  const stop = () => {
    motionCleanupRef.current?.();
    motionCleanupRef.current = null;
    pointerCleanupRef.current?.();
    pointerCleanupRef.current = null;
    setSource('idle');
  };

  useEffect(() => () => stop(), []);

  const onArenaLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setArena({ w: width, h: height });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Motion</Text>
      <Text style={styles.subtitle}>
        {source === 'devicemotion'
          ? 'Source: DeviceMotionEvent (mobile browsers)'
          : source === 'pointer'
          ? 'Source: Pointer fallback (move your mouse over the arena)'
          : 'Pick a source to start. Desktop browsers have no accelerometer.'}
      </Text>

      <View ref={arenaRef} style={styles.arena} onLayout={onArenaLayout}>
        <Animated.View
          style={[styles.ball, { transform: [{ translateX }, { translateY }] }]}
        />
      </View>

      <View style={styles.readout}>
        <Reading label="x" value={reading.x} />
        <Reading label="y" value={reading.y} />
        <Reading label="z" value={reading.z} />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.controls}>
        {source === 'idle' ? (
          <>
            <HapticButton
              label="Use motion sensor"
              onPress={startMotion}
              style={Haptics.ImpactFeedbackStyle.Medium}
            />
            <HapticButton
              label="Use mouse"
              onPress={startPointerFallback}
              style={Haptics.ImpactFeedbackStyle.Light}
            />
          </>
        ) : (
          <HapticButton
            label="Stop"
            onPress={stop}
            style={Haptics.ImpactFeedbackStyle.Light}
          />
        )}
        <HapticButton
          label="Success buzz"
          onPress={() =>
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          }
        />
      </View>
    </View>
  );
}

function Reading({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.readingCell}>
      <Text style={styles.readingLabel}>{label}</Text>
      <Text style={styles.readingValue}>{value.toFixed(2)}</Text>
    </View>
  );
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 16, backgroundColor: '#0f172a' },
  title: { color: '#f1f5f9', fontSize: 24, fontWeight: '700' },
  subtitle: { color: '#94a3b8', fontSize: 13 },
  arena: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ball: {
    width: BALL_SIZE,
    height: BALL_SIZE,
    borderRadius: BALL_SIZE / 2,
    backgroundColor: '#38bdf8',
    shadowColor: '#38bdf8',
    shadowOpacity: 0.6,
    shadowRadius: 12,
  },
  readout: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingVertical: 12,
  },
  readingCell: { alignItems: 'center' },
  readingLabel: { color: '#94a3b8', fontSize: 12, textTransform: 'uppercase' },
  readingValue: {
    color: '#f1f5f9',
    fontSize: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  error: { color: '#f87171', fontSize: 13 },
});
