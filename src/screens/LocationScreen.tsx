import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { HapticButton } from '../components/HapticButton';
import type { Coords } from '../types';

export function LocationScreen() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    if (!watching) return;

    let subscription: Location.LocationSubscription | undefined;
    let cancelled = false;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied.');
        setWatching(false);
        return;
      }

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        (loc) => {
          if (cancelled) return;
          setCoords({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            accuracy: loc.coords.accuracy,
            altitude: loc.coords.altitude,
            speed: loc.coords.speed,
            timestamp: loc.timestamp,
          });
        }
      );
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [watching]);

  const toggle = () => {
    setError(null);
    setWatching((w) => !w);
  };

  const copyPlatformLabel = Platform.select({
    ios: 'iOS Core Location',
    android: 'Android FusedLocationProvider',
    default: 'Web Geolocation',
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live GPS</Text>
      <Text style={styles.subtitle}>Source: {copyPlatformLabel}</Text>

      <View style={styles.card}>
        {coords ? (
          <>
            <Row label="Latitude" value={coords.latitude.toFixed(6)} />
            <Row label="Longitude" value={coords.longitude.toFixed(6)} />
            <Row
              label="Accuracy"
              value={coords.accuracy != null ? `±${coords.accuracy.toFixed(1)} m` : '—'}
            />
            <Row
              label="Altitude"
              value={coords.altitude != null ? `${coords.altitude.toFixed(1)} m` : '—'}
            />
            <Row
              label="Speed"
              value={coords.speed != null ? `${coords.speed.toFixed(2)} m/s` : '—'}
            />
            <Row
              label="Updated"
              value={new Date(coords.timestamp).toLocaleTimeString()}
            />
          </>
        ) : (
          <Text style={styles.placeholder}>
            {watching ? 'Acquiring fix…' : 'Press Start to begin tracking.'}
          </Text>
        )}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <HapticButton
        label={watching ? 'Stop tracking' : 'Start tracking'}
        onPress={toggle}
        style={
          watching
            ? Haptics.ImpactFeedbackStyle.Light
            : Haptics.ImpactFeedbackStyle.Medium
        }
      />
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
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
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rowLabel: { color: '#94a3b8', fontSize: 14 },
  rowValue: {
    color: '#f1f5f9',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  placeholder: { color: '#cbd5e1', fontSize: 14 },
  error: { color: '#f87171', fontSize: 13 },
});
