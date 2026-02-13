import React from 'react';
import { View } from 'react-native';
import { Typography } from '../atoms/Typography';
import { Card } from '../atoms/Layout';
import { Ionicons } from '@expo/vector-icons';

interface WorkoutHistoryItemProps {
    name: string;
    date: string;
    exerciseCount: number;
}

export function WorkoutHistoryItem({ name, date, exerciseCount }: WorkoutHistoryItemProps) {
    return (
        <Card className="mb-3 flex-row items-center justify-between py-3">
            <View>
                <Typography variant="subheading" className="mb-1">{name}</Typography>
                <Typography variant="caption">{new Date(date).toLocaleDateString()}</Typography>
            </View>
            <View className="flex-row items-center bg-background-light dark:bg-background-dark px-3 py-1 rounded-full">
                <Ionicons name="barbell-outline" size={14} color="#10deae" className="mr-1" />
                <Typography variant="caption" className="font-bold ml-1">{exerciseCount} Ex</Typography>
            </View>
        </Card>
    );
}
