import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, TouchableOpacity, Alert } from 'react-native';
import { ScreenContainer, Row, Card } from '../components/atoms/Layout';
import { Typography } from '../components/atoms/Typography';
import { Button } from '../components/atoms/Button';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSessionStore } from '../store/sessionStore';
import { db } from '../db/database';
import { WorkoutRepository } from '../db/repositories';
import { Ionicons, Feather } from '@expo/vector-icons';
import AddExerciseModal from '../components/AddExerciseModal';

// Extend Repository here or assume extended elsewhere
// For simplicity, defining fetch function inline
const getTemplates = async () => {
    return await db.getAllAsync<{ id: number, name: string, exerciseCount: number }>(
        `SELECT w.id, w.name, count(we.id) as exerciseCount 
         FROM workouts w
         LEFT JOIN workout_exercises we ON w.id = we.workout_id
         WHERE w.is_template = 1
         GROUP BY w.id`
    );
};

export default function TemplatesScreen() {
    const navigation = useNavigation<any>();
    const startSession = useSessionStore(state => state.startSession);
    const [templates, setTemplates] = useState<any[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingTemplateId, setEditingTemplateId] = useState<number | null>(null);

    const loadTemplates = useCallback(async () => {
        const data = await getTemplates();
        setTemplates(data);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadTemplates();
        }, [loadTemplates])
    );

    const handleCreateTemplate = async () => {
        Alert.prompt(
            "New Template",
            "Enter a name for your template",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Create",
                    onPress: async (name?: string) => {
                        if (name) {
                            const id = await WorkoutRepository.createWorkout(name);
                            await db.runAsync('UPDATE workouts SET is_template = 1 WHERE id = ?', [id]);
                            loadTemplates();
                            navigation.navigate('WorkoutPlanner', { templateId: id, templateName: name });
                        }
                    }
                }
            ],
            "plain-text"
        );
    };

    const handleStartTemplate = async (templateId: number, templateName: string) => {
        // Deep copy logic:
        // 1. Create new workout with name
        const newWorkoutId = await WorkoutRepository.createWorkout(templateName);

        // 2. Fetch template exercises
        const exercises = await db.getAllAsync<{ exercise_id: number, order_index: number }>(
            'SELECT exercise_id, order_index FROM workout_exercises WHERE workout_id = ? ORDER BY order_index ASC',
            [templateId]
        );

        // 3. Add to new workout
        for (const ex of exercises) {
            await WorkoutRepository.addExerciseToWorkout(newWorkoutId, ex.exercise_id, ex.order_index);
        }

        // 4. Start session
        startSession(newWorkoutId);
        navigation.navigate('LiveSession');
    };

    const handleDeleteTemplate = async (id: number) => {
        Alert.alert(
            "Delete Template",
            "Are you sure?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await db.runAsync('DELETE FROM workouts WHERE id = ?', [id]);
                        loadTemplates();
                    }
                }
            ]
        );
    };

    const handleAddExerciseToTemplate = async (exercise: { id: number }) => {
        if (editingTemplateId) {
            // Get max order
            const maxOrderRes = await db.getFirstAsync<{ maxOrder: number }>(
                'SELECT MAX(order_index) as maxOrder FROM workout_exercises WHERE workout_id = ?',
                [editingTemplateId]
            );
            const order = (maxOrderRes?.maxOrder || 0) + 1;

            await WorkoutRepository.addExerciseToWorkout(editingTemplateId, exercise.id, order);
            // Don't close modal, allow multiple adds
            Alert.alert("Success", "Exercise added to template.");
        }
    };

    return (
        <ScreenContainer>
            <Row className="justify-between items-center mb-6">
                <Typography variant="heading">Workout Templates</Typography>
                <Button label="+ Create" size="sm" onPress={handleCreateTemplate} />
            </Row>

            <FlatList
                data={templates}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={{ gap: 16, paddingBottom: 100 }}
                ListEmptyComponent={
                    <View className="items-center py-12 opacity-50">
                        <Feather name="clipboard" size={48} color="#9CA3AF" />
                        <Typography variant="body" className="mt-4 text-gray-500">No templates yet.</Typography>
                        <Typography variant="caption" className="text-gray-400">Create one to plan your workouts.</Typography>
                    </View>
                }
                renderItem={({ item }) => (
                    <Card>
                        <Row className="justify-between items-center mb-2">
                            <View>
                                <Typography variant="subheading">{item.name}</Typography>
                                <Typography variant="caption">{item.exerciseCount} Exercises</Typography>
                            </View>
                            <Row className="gap-2">
                                <TouchableOpacity onPress={() => handleDeleteTemplate(item.id)} className="p-2">
                                    <Feather name="trash-2" size={20} color="#EF4444" />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('WorkoutPlanner', { templateId: item.id, templateName: item.name })}
                                    className="p-2"
                                >
                                    <Feather name="edit-2" size={20} color="#3B82F6" />
                                </TouchableOpacity>
                            </Row>
                        </Row>
                        <Button
                            label="Start Workout"
                            variant="primary"
                            onPress={() => handleStartTemplate(item.id, item.name)}
                            className="w-full mt-2"
                        />
                    </Card>
                )}
            />

            <AddExerciseModal
                visible={modalVisible}
                onClose={() => {
                    setModalVisible(false);
                    setEditingTemplateId(null);
                    loadTemplates(); // Refresh counts
                }}
                onSelect={handleAddExerciseToTemplate}
            />
        </ScreenContainer>
    );
}
