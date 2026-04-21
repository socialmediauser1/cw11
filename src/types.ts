import type { ImpactFeedbackStyle } from 'expo-haptics';

export type TabParamList = {
  Camera: undefined;
  Location: undefined;
  Sensors: undefined;
};

export interface Coords {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  speed: number | null;
  timestamp: number;
}

export interface SensorReading {
  x: number;
  y: number;
  z: number;
}

export interface CaptureResult {
  uri: string;
  width: number;
  height: number;
}

export interface HapticButtonProps {
  label: string;
  onPress: () => void;
  style?: ImpactFeedbackStyle;
  disabled?: boolean;
}
