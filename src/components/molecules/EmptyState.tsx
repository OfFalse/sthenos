import React from 'react';
import { View } from 'react-native';
import { Typography } from '../atoms/Typography';
import { Button } from '../atoms/Button';
import { Ionicons } from '@expo/vector-icons';

interface EmptyStateProps {
    icon?: keyof typeof Ionicons.glyphMap;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}

export function EmptyState({ icon = 'barbell-outline', title, description, actionLabel, onAction }: EmptyStateProps) {
    return (
        <View className="flex-1 items-center justify-center p-8 opacity-70">
            <Ionicons name={icon} size={64} color="#10deae" style={{ marginBottom: 16 }} />
            <Typography variant="heading" className="text-center mb-2">{title}</Typography>
            {description && <Typography variant="caption" className="text-center mb-6">{description}</Typography>}

            {actionLabel && onAction && (
                <Button label={actionLabel} onPress={onAction} variant="secondary" size="md" />
            )}
        </View>
    );
}
