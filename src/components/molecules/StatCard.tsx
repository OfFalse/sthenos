import React from 'react';
import { View } from 'react-native';
import { Typography } from '../atoms/Typography';
import { Card } from '../atoms/Layout';

interface StatCardProps {
    label: string;
    value: string | number;
    subtext?: string;
}

export function StatCard({ label, value, subtext }: StatCardProps) {
    return (
        <Card className="flex-1 min-h-[100px] justify-center">
            <Typography variant="caption" className="mb-2">{label}</Typography>
            <Typography variant="heading">{value}</Typography>
            {subtext && <Typography variant="caption" className="mt-1 text-xs">{subtext}</Typography>}
        </Card>
    );
}
