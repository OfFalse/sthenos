import './global.css';
import React, { useEffect } from 'react';
import { View } from 'react-native';

import { useColorScheme } from 'nativewind';
import { useThemeStore } from './src/store/themeStore';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { initDatabase } from './src/db/database';
import HomeScreen from './src/screens/HomeScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import LiveSessionScreen from './src/screens/LiveSessionScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import WorkoutPlannerScreen from './src/screens/WorkoutPlannerScreen';
import { Toast } from './src/components/atoms/Toast';
import { SessionBanner } from './src/components/molecules/SessionBanner';
import { SessionTimerManager } from './src/components/logic/SessionTimerManager';
import { TabNavigator } from './src/navigation/TabNavigator';

const Stack = createNativeStackNavigator();

export default function App() {
  const { theme } = useThemeStore();
  const { colorScheme, setColorScheme } = useColorScheme();

  const navigationRef = useNavigationContainerRef();
  const [currentRoute, setCurrentRoute] = React.useState<string | undefined>();
  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await initDatabase();
      } catch (e) {
        console.warn(e);
      } finally {
        setIsReady(true);
      }
    }
    prepare();
  }, []);

  // Sync theme
  useEffect(() => {
    setColorScheme(theme);
  }, [theme]);

  if (!isReady) {
    return null; // Or a loading screen
  }

  // Track route name
  const handleStateChange = () => {
    const route = navigationRef.getCurrentRoute();
    setCurrentRoute(route?.name);
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={handleStateChange}
      onStateChange={handleStateChange}
    >
      <StatusBar style="auto" />
      <View style={{ flex: 1 }}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={TabNavigator} />
          <Stack.Screen name="LiveSession" component={LiveSessionScreen} />
          <Stack.Screen name="History" component={HistoryScreen} />
          <Stack.Screen name="Analytics" component={AnalyticsScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="WorkoutPlanner" component={WorkoutPlannerScreen} />
        </Stack.Navigator>
        <SessionBanner
          currentRouteName={currentRoute}
          onNavigate={() => navigationRef.navigate('LiveSession')}
        />
        <SessionTimerManager />
      </View>
      <Toast />
    </NavigationContainer>
  );
}
