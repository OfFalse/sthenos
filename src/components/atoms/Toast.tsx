import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { Typography } from './Typography';
import { useUIStore } from '../../store/uiStore';
import { cn } from '../../utils/cn';

export function Toast() {
    const { toast } = useUIStore();

    if (!toast.visible) return null;

    const bgColors = {
        success: 'bg-[#10deae]', // Primary Teal
        error: 'bg-[#F44336]',
        info: 'bg-surface-light dark:bg-surface-dark border border-gray-200 dark:border-gray-700',
    };

    const textColors = {
        success: 'text-black',
        error: 'text-white',
        info: 'text-black dark:text-white',
    };

    return (
        <Animated.View
            entering={FadeInUp.springify()}
            exiting={FadeOutUp}
            className="absolute top-12 left-4 right-4 z-50 items-center"
        >
            <View className={cn("px-6 py-3 rounded-full shadow-lg", bgColors[toast.type])}>
                <Typography className={cn("font-semibold", textColors[toast.type])}>
                    {toast.message}
                </Typography>
            </View>
        </Animated.View>
    );
}
