import React, { useState } from 'react';
import { TextInput, TouchableOpacity } from 'react-native';
import { ThemedView } from './ThemedView';
import { ThemedText } from './ThemedText';
import { useSessionStore } from '../store/sessionStore';
import { useSettingsStore } from '../store/settingsStore';

interface SetRowProps {
    setNumber: number;
    previous?: { reps: number, weight: number } | null;
    onComplete: (reps: number, weight: number) => void;
}

export default function SetRow({ setNumber, previous, onComplete }: SetRowProps) {
    const [reps, setReps] = useState('');
    const [weight, setWeight] = useState('');
    const [isCompleted, setIsCompleted] = useState(false);
    const startTimer = useSessionStore(state => state.startInterSetTimer);
    const { defaultRestSeconds, unitSystem } = useSettingsStore();

    const handleComplete = () => {
        if (!isCompleted) {
            setIsCompleted(true);
            onComplete(Number(reps), Number(weight));

            startTimer(defaultRestSeconds);
        } else {
            setIsCompleted(false);
            // Logic to un-complete?
        }
    };

    const fillFromPrevious = () => {
        if (previous) {
            setReps(previous.reps.toString());
            setWeight(previous.weight.toString());
        }
    };

    const unitLabel = unitSystem === 'metric' ? 'kg' : 'lbs';

    return (
        <ThemedView className={`flex-row items-center p-2 mb-2 border-b border-surface-light dark:border-surface-dark ${isCompleted ? 'opacity-50' : ''}`}>
            {/* Set Number */}
            <ThemedText className="w-8 text-center text-gray-400">{setNumber}</ThemedText>

            {/* Previous Data Button */}
            <TouchableOpacity
                className="flex-1 items-center justify-center p-2 bg-surface-light dark:bg-surface-dark rounded mx-2"
                onPress={fillFromPrevious}
                disabled={!previous}
            >
                <ThemedText className="text-xs text-gray-500">
                    {previous ? `${previous.reps} x ${previous.weight}kg` : '-'}
                </ThemedText>
            </TouchableOpacity>

            {/* Inputs */}
            <TextInput
                className="w-16 h-10 bg-surface-light dark:bg-surface-dark text-center rounded mx-1 text-black dark:text-white"
                placeholder="Reps"
                keyboardType="numeric"
                value={reps}
                onChangeText={setReps}
                placeholderTextColor="#9CA3AF"
            />
            <TextInput
                className="w-16 h-10 bg-surface-light dark:bg-surface-dark text-center rounded mx-1 text-black dark:text-white"
                placeholder={unitLabel}
                keyboardType="numeric"
                value={weight}
                onChangeText={setWeight}
                placeholderTextColor="#9CA3AF"
            />

            {/* Complete Checkbox */}
            <TouchableOpacity
                onPress={handleComplete}
                className={`w-10 h-10 rounded items-center justify-center ml-2 ${isCompleted ? 'bg-primary' : 'bg-surface-light dark:bg-surface-dark'}`}
            >
                {isCompleted && <ThemedText className="text-black font-bold">✓</ThemedText>}
            </TouchableOpacity>
        </ThemedView>
    );
}
