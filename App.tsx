import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Platform, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CameraScreen } from './src/screens/CameraScreen';
import { LocationScreen } from './src/screens/LocationScreen';
import { SensorsScreen } from './src/screens/SensorsScreen';
import type { TabParamList } from './src/types';

const Tab = createBottomTabNavigator<TabParamList>();

const tabIcon = (emoji: string) =>
  function TabIcon(props: { color: string; size: number }) {
    return (
      <Text style={{ fontSize: props.size, color: props.color }}>{emoji}</Text>
    );
  };

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#38bdf8',
            tabBarInactiveTintColor: '#94a3b8',
            tabBarStyle: {
              backgroundColor: '#0f172a',
              borderTopColor: '#1e293b',
              paddingBottom: Platform.select({ ios: 8, android: 4, default: 4 }),
            },
            headerStyle: { backgroundColor: '#0f172a' },
            headerTintColor: '#f1f5f9',
          }}
        >
          <Tab.Screen
            name="Camera"
            component={CameraScreen}
            options={{ tabBarIcon: tabIcon('📷') }}
          />
          <Tab.Screen
            name="Location"
            component={LocationScreen}
            options={{ tabBarIcon: tabIcon('📍') }}
          />
          <Tab.Screen
            name="Sensors"
            component={SensorsScreen}
            options={{ tabBarIcon: tabIcon('🎯') }}
          />
        </Tab.Navigator>
      </NavigationContainer>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
