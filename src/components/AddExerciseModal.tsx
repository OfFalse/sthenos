import React, { useState, useEffect } from 'react';
import { Modal, FlatList, TouchableOpacity, View, ScrollView } from 'react-native';
import { Typography } from './atoms/Typography';
import { Button } from './atoms/Button';
import { Row, Divider } from './atoms/Layout';
import { ExerciseRepository } from '../db/repositories';
import { cn } from '../utils/cn';

interface AddExerciseModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (exercise: { id: number, name: string, type: 'weight' | 'time' }) => void;
}

const MUSCLE_GROUPS = ["All", "Chest", "Back", "Legs", "Shoulders", "Triceps", "Biceps", "Core", "Cardio"];

export default function AddExerciseModal({ visible, onClose, onSelect }: AddExerciseModalProps) {
    const [exercises, setExercises] = useState<{ id: number, name: string, type: 'weight' | 'time' }[]>([]);
    const [selectedMuscle, setSelectedMuscle] = useState<string>("All");

    useEffect(() => {
        if (visible) {
            loadExercises();
        }
    }, [visible, selectedMuscle]);

    async function loadExercises() {
        try {
            const filter = selectedMuscle === "All" ? undefined : { muscle: selectedMuscle };
            const result = await ExerciseRepository.getExercises(filter);
            setExercises(result);
        } catch (e) {
            console.error(e);
        }
    }

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View className="flex-1 justify-end bg-black/50">
                <View className="h-3/4 bg-background-light dark:bg-background-dark p-4 rounded-t-3xl border-t-2 border-primary">
                    <Row className="justify-between mb-4">
                        <Typography variant="subheading">Select Exercise</Typography>
                        <Button label="Close" onPress={onClose} variant="danger" size="sm" />
                    </Row>

                    {/* Filter Chips */}
                    <View className="mb-4">
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                            {MUSCLE_GROUPS.map((muscle) => (
                                <TouchableOpacity
                                    key={muscle}
                                    onPress={() => setSelectedMuscle(muscle)}
                                    className={cn(
                                        "px-4 py-2 rounded-full border",
                                        selectedMuscle === muscle
                                            ? "bg-primary border-primary"
                                            : "bg-transparent border-gray-300 dark:border-gray-700"
                                    )}
                                >
                                    <Typography
                                        variant="caption"
                                        className={selectedMuscle === muscle ? "text-black font-bold" : "text-gray-500"}
                                    >
                                        {muscle}
                                    </Typography>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    <Divider />

                    <FlatList
                        data={exercises}
                        keyExtractor={item => item.id.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                className="p-4 border-b border-gray-100 dark:border-gray-800 flex-row justify-between items-center"
                                onPress={() => onSelect(item)}
                            >
                                <Typography variant="body">{item.name}</Typography>
                                <Typography variant="caption" className="uppercase text-xs">{item.type}</Typography>
                            </TouchableOpacity>
                        )}
                        className="mt-2"
                    />
                </View>
            </View>
        </Modal>
    );
}
