import React from 'react';
import { View } from 'react-native';
import { Typography } from '../atoms/Typography';
import { Card } from '../atoms/Layout';
import { Ionicons } from '@expo/vector-icons';
import { cn } from '../../utils/cn';

interface StreakCardProps {
    streak: number;
}

export function StreakCard({ streak }: StreakCardProps) {
    const isActive = streak > 0;

    return (
        <Card className={cn("flex-row items-center justify-between bg-surface-light dark:bg-surface-dark border-l-4", isActive ? "border-primary" : "border-gray-500")}>
            <View>
                <Typography variant="caption" className="uppercase font-bold tracking-wider mb-1">Current Streak</Typography>
                <View className="flex-row items-baseline">
                    <Typography variant="display" className="text-4xl">{streak}</Typography>
                    <Typography variant="heading" color="caption" className="ml-1">days</Typography>
                </View>
            </View>
            <View className={cn("p-4 rounded-full", isActive ? "bg-primary/20" : "bg-gray-200 dark:bg-gray-800")}>
                <Ionicons
                    name="flame"
                    size={32}
                    color={isActive ? "#10deae" : "#9CA3AF"}
                />
            </View>
        </Card>
    );
}
