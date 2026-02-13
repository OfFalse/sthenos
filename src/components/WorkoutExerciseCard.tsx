import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Layout, FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { Card, Divider, Row } from './atoms/Layout';
import { Typography } from './atoms/Typography';
import { Button } from './atoms/Button';
import { SetInputRow } from './molecules/SetInputRow';
import { ExerciseHeader } from './molecules/ExerciseHeader';
import { ExerciseRepository } from '../db/repositories';
import { useSettingsStore } from '../store/settingsStore';

interface WorkoutExerciseCardProps {
    exerciseId: number;
    exerciseName: string;
    exerciseType: 'weight' | 'time';
    onSetComplete?: (reps: number, weight: number) => void;
    workoutId?: number; // Optional: If provided, fetches sets for this specific workout (e.g. template or history)
}

export default function WorkoutExerciseCard({ exerciseId, exerciseName, exerciseType, onSetComplete, workoutId }: WorkoutExerciseCardProps) {
    const [sets, setSets] = useState<{ id: number; setNumber: number, reps?: number, weight?: number }[]>([{ id: 1, setNumber: 1 }]);
    const [previousData, setPreviousData] = useState<{ reps: number, weight: number } | null>(null);
    const { unitSystem } = useSettingsStore();

    useEffect(() => {
        async function loadData() {
            if (workoutId) {
                // Load sets for this specific workout
                // Fetch from sets table via workout_exercises
                // For now, let's keep it simple and just show previous history if not in specific mode
                // TODO: Implement fetching specific sets for this workoutId
            }

            const data = await ExerciseRepository.getLatestSet(exerciseId);
            setPreviousData(data);
        }
        loadData();
    }, [exerciseId, workoutId]);

    const addSet = () => {
        setSets([...sets, { id: sets.length + 1, setNumber: sets.length + 1 }]);
    };

    const handleSetComplete = (setIndex: number, reps: number, weight: number) => {
        console.log(`Set ${setIndex + 1} completed: ${reps} x ${weight} (Type: ${exerciseType})`);

        if (onSetComplete) {
            onSetComplete(reps, weight);
        }
        // Here we would call WorkoutRepository.saveSet()
    };

    return (
        <Card className="mb-4">
            <ExerciseHeader name={exerciseName} onMenuPress={() => console.log('Open Menu')} />

            <Divider />

            {/* Header Labels */}
            <Row className="mb-2 px-1">
                <View className="w-8 mr-2"><Typography variant="caption" className="text-center">Set</Typography></View>
                <View className="flex-1 mr-2"><Typography variant="caption" className="text-center">Previous</Typography></View>
                <View className="w-16 mx-1"><Typography variant="caption" className="text-center">{exerciseType === 'time' ? 'Time' : 'Reps'}</Typography></View>
                <View className="w-16 mx-1"><Typography variant="caption" className="text-center">Weight</Typography></View>
                <View className="w-10 ml-2"><Typography variant="caption" className="text-center">Done</Typography></View>
            </Row>

            {sets.map((set, index) => (
                <Animated.View
                    key={set.id}
                    entering={FadeInDown}
                    exiting={FadeOutUp}
                    layout={Layout.springify()}
                >
                    <SetInputRow
                        setNumber={set.setNumber}
                        previous={previousData}
                        onComplete={(reps, weight) => handleSetComplete(index, reps, weight)}
                        type={exerciseType}
                    />
                </Animated.View>
            ))}

            <Animated.View layout={Layout.springify()} className="mt-4">
                <Button
                    variant="secondary"
                    size="sm"
                    label="+ Add Set"
                    onPress={addSet}
                />
            </Animated.View>
        </Card>
    );
}
