import React, { useEffect, useState } from 'react';
import { ScrollView, View, Alert } from 'react-native';
import { ScreenContainer, Row } from '../components/atoms/Layout';
import { Typography } from '../components/atoms/Typography';
import { Button } from '../components/atoms/Button';
import { EmptyState } from '../components/molecules/EmptyState';
import { useSessionStore } from '../store/sessionStore';
import { useNavigation } from '@react-navigation/native';
import InterSetTimer from '../components/InterSetTimer';
import WorkoutExerciseCard from '../components/WorkoutExerciseCard';
import AddExerciseModal from '../components/AddExerciseModal';
import { ExerciseRepository } from '../db/repositories';

import { Feather } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';

export default function LiveSessionScreen() {
    const navigation = useNavigation<any>();
    const { elapsedSeconds, isSessionActive, tickSession, endSession, pauseSession, resumeSession, isPaused, startSession } = useSessionStore();
    const [modalVisible, setModalVisible] = useState(false);

    // Local state for the workout (exercises)
    const [activeExercises, setActiveExercises] = useState<{ id: number, name: string, type: 'weight' | 'time' }[]>([]);

    useEffect(() => {
        // Seed DB and fetch exercises (mock for now)
        async function setup() {
            await ExerciseRepository.seedExercises();
            // Just adding mock exercises for the session
            // In a real app, strict mode might fire this twice, so check existing
            if (activeExercises.length === 0) {
                // Fetch full details for these mock IDs if possible, or just hardcode for demo
                setActiveExercises([
                    { id: 1, name: 'Squat', type: 'weight' },
                    { id: 2, name: 'Bench Press', type: 'weight' },
                ]);
            }

            if (!isSessionActive) {
                startSession(1); // Start a dummy workout ID
            }
        }
        setup();
    }, []);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleFinish = () => {
        Alert.alert(
            "Finish Workout",
            "Do you want to save this session?",
            [
                {
                    text: "Discard",
                    style: "destructive",
                    onPress: () => {
                        endSession();
                        navigation.navigate('MainTabs');
                    }
                },
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Save",
                    onPress: () => {
                        // In a real app, we'd update the workout status to 'completed' here
                        endSession();
                        navigation.navigate('MainTabs');
                    }
                }
            ]
        );
    };

    const handleMinimize = () => {
        navigation.navigate('MainTabs'); // "Minimize" by going to Home. State persists.
    };

    const [sessionStats, setSessionStats] = useState({ totalReps: 0, totalVolume: 0 });

    const handleSetCompleted = (reps: number, weight: number) => {
        setSessionStats(prev => ({
            totalReps: prev.totalReps + reps,
            totalVolume: prev.totalVolume + (reps * weight)
        }));
    };

    return (
        <ScreenContainer>
            {/* Header */}
            <Row className="justify-between mb-6 items-center">
                <TouchableOpacity
                    onPress={handleMinimize}
                    className="p-2 -ml-2 rounded-full"
                >
                    <Feather name="chevron-down" size={28} color="#9CA3AF" />
                </TouchableOpacity>

                <View className="items-center flex-1">
                    <Typography variant="subheading" color="default">Current Session</Typography>
                    <Typography variant="display" color="primary" className="font-mono">
                        {formatTime(elapsedSeconds)}
                    </Typography>
                </View>

                {/* Spacer to center title if needed, or remove flex-1 for left-align */}
                <View className="w-8" />
            </Row>

            {/* Controls & Stats */}
            <Row className="gap-4 mb-6 items-center">
                {/* Session Stats - Takes remaining space */}
                <View className="flex-1 bg-gray-100 dark:bg-gray-800/50 p-3 rounded-2xl flex-row justify-around items-center border border-gray-200 dark:border-gray-700">
                    <View className="items-center">
                        <Typography variant="heading" className="text-primary font-mono">{sessionStats.totalReps}</Typography>
                        <Typography variant="caption" className="text-[10px] uppercase tracking-wider">Reps</Typography>
                    </View>
                    <View className="w-[1px] h-8 bg-gray-300 dark:bg-gray-600" />
                    <View className="items-center">
                        <Typography variant="heading" className="text-primary font-mono">{sessionStats.totalVolume}</Typography>
                        <Typography variant="caption" className="text-[10px] uppercase tracking-wider">Volume</Typography>
                    </View>
                </View>

                {/* Icon Buttons */}
                <Row className="gap-3">
                    {isPaused ? (
                        <TouchableOpacity
                            onPress={resumeSession}
                            className="w-12 h-12 bg-primary items-center justify-center rounded-full shadow-sm"
                        >
                            <Feather name="play" size={24} color="white" />
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                            onPress={pauseSession}
                            className="w-12 h-12 bg-primary items-center justify-center rounded-full shadow-sm"
                        >
                            <Feather name="pause" size={24} color="white" />
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        onPress={handleFinish}
                        className="w-12 h-12 bg-danger items-center justify-center rounded-full shadow-sm"
                    >
                        <Feather name="square" size={24} color="white" />
                    </TouchableOpacity>
                </Row>
            </Row>

            {/* Exercise List */}
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {activeExercises.map(ex => (
                    <WorkoutExerciseCard
                        key={ex.id}
                        exerciseId={ex.id}
                        exerciseName={ex.name}
                        exerciseType={ex.type}
                        onSetComplete={handleSetCompleted}
                    />
                ))}

                <View className="mt-4 mb-32">
                    <Button
                        label="+ Add Exercise"
                        onPress={() => setModalVisible(true)}
                        variant="secondary"
                    />
                </View>
            </ScrollView>

            <AddExerciseModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onSelect={(ex) => {
                    setActiveExercises([...activeExercises, ex]);
                    setModalVisible(false);
                }}
            />

            <InterSetTimer />
        </ScreenContainer>
    );
}
