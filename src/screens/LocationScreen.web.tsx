import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HapticButton } from '../components/HapticButton';
import type { Coords } from '../types';

export function LocationScreen() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [watching, setWatching] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setWatching(false);
  }, []);

  const start = useCallback(() => {
    setError(null);
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by this browser.');
      return;
    }
    setWatching(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy ?? null,
          altitude: pos.coords.altitude ?? null,
          speed: pos.coords.speed ?? null,
          timestamp: pos.timestamp,
        });
      },
      (err) => {
        setError(`${err.code === 1 ? 'Permission denied' : 'Geolocation error'}: ${err.message}`);
        stop();
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 }
    );
  }, [stop]);

  useEffect(() => () => stop(), [stop]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live GPS</Text>
      <Text style={styles.subtitle}>Source: Browser Geolocation API</Text>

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
            <Row label="Updated" value={new Date(coords.timestamp).toLocaleTimeString()} />
          </>
        ) : (
          <Text style={styles.placeholder}>
            {watching ? 'Acquiring fix… (allow the browser permission prompt)' : 'Press Start to begin tracking.'}
          </Text>
        )}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <HapticButton
        label={watching ? 'Stop tracking' : 'Start tracking'}
        onPress={watching ? stop : start}
        style={
          watching
            ? Haptics.ImpactFeedbackStyle.Light
            : Haptics.ImpactFeedbackStyle.Medium
        }
      />

      <Text style={styles.hint}>
        Tip: browsers require HTTPS or localhost for geolocation. Desktop accuracy is
        usually IP-based and may be off by km.
      </Text>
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
  container: { flex: 1, padding: 20, gap: 16, backgroundColor: '#0f172a' },
  title: { color: '#f1f5f9', fontSize: 24, fontWeight: '700' },
  subtitle: { color: '#94a3b8', fontSize: 13 },
  card: { backgroundColor: '#1e293b', borderRadius: 12, padding: 16, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  rowLabel: { color: '#94a3b8', fontSize: 14 },
  rowValue: { color: '#f1f5f9', fontSize: 14, fontVariant: ['tabular-nums'] },
  placeholder: { color: '#cbd5e1', fontSize: 14 },
  error: { color: '#f87171', fontSize: 13 },
  hint: { color: '#64748b', fontSize: 12, fontStyle: 'italic' },
});
