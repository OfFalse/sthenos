import React, { useState, useEffect } from 'react';
import { TouchableOpacity, View, TextInput } from 'react-native';
import { Typography } from '../atoms/Typography';
import { NumberInput } from '../atoms/Input';
import { Row } from '../atoms/Layout';
import { cn } from '../../utils/cn';
import { useSettingsStore } from '../../store/settingsStore';
import { useSessionStore } from '../../store/sessionStore';

interface SetInputRowProps {
    setNumber: number;
    previous?: { reps: number; weight: number; time_seconds?: number } | null;
    onComplete: (reps: number, weight: number) => void;
    type?: 'weight' | 'time';
}

// Helper to format/parse time
const toMMSS = (seconds: number) => {
    if (!seconds) return '';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
};

const parseTime = (input: string): number => {
    if (!input) return 0;
    if (input.includes(':')) {
        const [m, s] = input.split(':').map(Number);
        return (m || 0) * 60 + (s || 0);
    }
    return Number(input); // Assume seconds if no colon
};

export function SetInputRow({ setNumber, previous, onComplete, type = 'weight' }: SetInputRowProps) {
    const [repsOrTime, setRepsOrTime] = useState('');
    const [weight, setWeight] = useState('');
    const [isCompleted, setIsCompleted] = useState(false);
    const { defaultRestSeconds, unitSystem } = useSettingsStore();
    const startTimer = useSessionStore(state => state.startInterSetTimer);

    const unitLabel = unitSystem === 'metric' ? 'kg' : 'lbs';

    const handleComplete = () => {
        if (!isCompleted) {
            if (!repsOrTime || (type === 'weight' && !weight)) return;
            // For time, weight might be 0/bodyweight

            setIsCompleted(true);
            const val = type === 'time' ? parseTime(repsOrTime) : Number(repsOrTime);
            const w = weight ? Number(weight) : 0;
            onComplete(val, w);
            startTimer(defaultRestSeconds);
        } else {
            setIsCompleted(false);
        }
    };

    const fillFromPrevious = () => {
        if (previous) {
            if (type === 'time' && previous.time_seconds) {
                setRepsOrTime(toMMSS(previous.time_seconds));
            } else {
                setRepsOrTime(previous.reps.toString());
            }
            setWeight(previous.weight.toString());
        }
    };

    const getPreviousLabel = () => {
        if (!previous) return '-';
        if (type === 'time' && previous.time_seconds) {
            return `${toMMSS(previous.time_seconds)} @ ${previous.weight}${unitLabel}`;
        }
        return `${previous.reps} x ${previous.weight} ${unitLabel}`;
    };

    return (
        <Row className={cn("py-2 border-b border-gray-100 dark:border-gray-800", isCompleted && "opacity-50")}>

            {/* Set Number */}
            <View className="w-8 items-center justify-center">
                <Typography variant="caption" className="font-bold text-gray-400">{setNumber}</Typography>
            </View>

            {/* Previous Data */}
            <TouchableOpacity
                className="flex-1 items-center justify-center mx-2 py-3 rounded bg-gray-50 dark:bg-gray-800 disabled:opacity-30"
                onPress={fillFromPrevious}
                disabled={!previous || isCompleted}
            >
                <Typography variant="caption" className="text-gray-400">
                    {getPreviousLabel()}
                </Typography>
            </TouchableOpacity>

            {/* Inputs */}
            {type === 'time' ? (
                <TextInput
                    value={repsOrTime}
                    onChangeText={setRepsOrTime}
                    placeholder="mm:ss"
                    className={cn(
                        "w-16 mx-1 h-12 bg-surface-light dark:bg-surface-dark text-black dark:text-white p-2 rounded text-center",
                    )}
                    placeholderTextColor="#9CA3AF"
                    editable={!isCompleted}
                    keyboardType="numbers-and-punctuation"
                />
            ) : (
                <NumberInput
                    value={repsOrTime}
                    onChangeText={setRepsOrTime}
                    placeholder="Reps"
                    className="w-16 mx-1 h-12"
                    editable={!isCompleted}
                />
            )}

            <NumberInput
                value={weight}
                onChangeText={setWeight}
                placeholder={unitLabel}
                className="w-16 mx-1 h-12"
                editable={!isCompleted}
            />

            {/* Complete Toggle */}
            <TouchableOpacity
                onPress={handleComplete}
                className={cn(
                    "w-12 h-12 rounded-lg items-center justify-center ml-2 border",
                    isCompleted
                        ? "bg-primary border-primary"
                        : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                )}
            >
                {isCompleted && <Typography className="text-black font-bold text-lg">✓</Typography>}
            </TouchableOpacity>
        </Row>
    );
}
