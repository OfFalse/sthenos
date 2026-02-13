import React from 'react';
import { View, TouchableOpacity, Alert } from 'react-native'; // Removed SafeAreaView as we want floating
import { Typography } from '../atoms/Typography';
import { useSessionStore } from '../../store/sessionStore';
import { Feather } from '@expo/vector-icons';
import { cn } from '../../utils/cn';

interface SessionBannerProps {
    currentRouteName?: string;
    onNavigate: () => void;
}

export function SessionBanner({ currentRouteName, onNavigate }: SessionBannerProps) {
    const { isSessionActive, elapsedSeconds, endSession } = useSessionStore();

    if (!isSessionActive || currentRouteName === 'LiveSession') {
        return null;
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleDiscard = () => {
        Alert.alert(
            "Discard Session?",
            "This will end your current workout without saving.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Discard",
                    style: "destructive",
                    onPress: () => endSession()
                }
            ]
        );
    };

    return (
        <View className="absolute bottom-8 left-4 right-4 items-center z-50">
            <View
                className={cn(
                    "flex-row items-center justify-between px-4 py-3 bg-gray-900/95 dark:bg-gray-800/95 rounded-full shadow-xl w-full border border-gray-700 backdrop-blur-md"
                )}
            >
                {/* Expand Action (Left) */}
                <TouchableOpacity onPress={onNavigate} className="p-2 bg-primary rounded-full">
                    <Feather name="chevron-up" size={20} color="black" />
                </TouchableOpacity>

                {/* Info (Center) */}
                <TouchableOpacity onPress={onNavigate} className="flex-row items-center gap-2">
                    <View className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <Typography variant="mono" className="text-xl text-white font-bold tracking-widest">
                        {formatTime(elapsedSeconds)}
                    </Typography>
                </TouchableOpacity>

                {/* Discard Action (Right) */}
                <TouchableOpacity onPress={handleDiscard} className="p-2">
                    <Feather name="trash-2" size={20} color="#EF4444" />
                </TouchableOpacity>
            </View>
        </View>
    );
}
