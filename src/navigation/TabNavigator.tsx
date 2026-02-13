import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import TemplatesScreen from '../screens/TemplatesScreen';
import { useThemeStore } from '../store/themeStore';
import { View } from 'react-native';

const Tab = createBottomTabNavigator();

export function TabNavigator() {
    const { theme } = useThemeStore();
    const isDark = theme === 'dark';

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
                    borderTopColor: isDark ? '#374151' : '#E5E7EB',
                },
                tabBarActiveTintColor: '#10deae',
                tabBarInactiveTintColor: '#9CA3AF',
            }}
        >
            <Tab.Screen
                name="HomeTab"
                component={HomeScreen}
                options={{
                    tabBarLabel: 'Home',
                    tabBarIcon: ({ color, size }) => (
                        <Feather name="home" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="TemplatesTab"
                component={TemplatesScreen}
                options={{
                    tabBarLabel: 'Workouts',
                    tabBarIcon: ({ color, size }) => (
                        <Feather name="clipboard" size={size} color={color} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}
