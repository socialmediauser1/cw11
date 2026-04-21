import * as Haptics from 'expo-haptics';
import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { HapticButton } from '../components/HapticButton';
import type { SensorReading } from '../types';

const BALL_SIZE = 56;
const TILT_GAIN = 160;

export function SensorsScreen() {
  const [reading, setReading] = useState<SensorReading>({ x: 0, y: 0, z: 0 });
  const [enabled, setEnabled] = useState(true);
  const [arena, setArena] = useState({ w: 0, h: 0 });

  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Accelerometer.setUpdateInterval(16);
    if (!enabled) return;

    const sub = Accelerometer.addListener(({ x, y, z }) => {
      setReading({ x, y, z });

      const maxX = Math.max(0, arena.w / 2 - BALL_SIZE / 2);
      const maxY = Math.max(0, arena.h / 2 - BALL_SIZE / 2);
      const nextX = clamp(x * TILT_GAIN, -maxX, maxX);
      const nextY = clamp(-y * TILT_GAIN, -maxY, maxY);

      Animated.spring(translateX, {
        toValue: nextX,
        useNativeDriver: true,
        friction: 6,
        tension: 80,
      }).start();
      Animated.spring(translateY, {
        toValue: nextY,
        useNativeDriver: true,
        friction: 6,
        tension: 80,
      }).start();
    });

    return () => sub.remove();
  }, [enabled, arena.w, arena.h, translateX, translateY]);

  const onArenaLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setArena({ w: width, h: height });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Accelerometer</Text>
      <Text style={styles.subtitle}>Tilt your device to move the ball.</Text>

      <View style={styles.arena} onLayout={onArenaLayout}>
        <Animated.View
          style={[
            styles.ball,
            { transform: [{ translateX }, { translateY }] },
          ]}
        />
      </View>

      <View style={styles.readout}>
        <Reading label="x" value={reading.x} />
        <Reading label="y" value={reading.y} />
        <Reading label="z" value={reading.z} />
      </View>

      <View style={styles.controls}>
        <HapticButton
          label={enabled ? 'Pause' : 'Resume'}
          onPress={() => setEnabled((v) => !v)}
          style={Haptics.ImpactFeedbackStyle.Light}
        />
        <HapticButton
          label="Success buzz"
          onPress={() =>
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          }
        />
        <HapticButton
          label="Error buzz"
          onPress={() =>
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
          }
          style={Haptics.ImpactFeedbackStyle.Heavy}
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
  container: {
    flex: 1,
    padding: 20,
    gap: 16,
    backgroundColor: '#0f172a',
  },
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
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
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
  },
});
