import React, { useEffect, useState } from 'react';
import { ScrollView, View, Alert } from 'react-native';
import { ScreenContainer, Row } from '../components/atoms/Layout';
import { Typography } from '../components/atoms/Typography';
import { Button } from '../components/atoms/Button';
import { useNavigation, useRoute } from '@react-navigation/native';
import { db } from '../db/database';
import { WorkoutRepository } from '../db/repositories';
import WorkoutExerciseCard from '../components/WorkoutExerciseCard';
import AddExerciseModal from '../components/AddExerciseModal';
import { Feather } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';

export default function WorkoutPlannerScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { templateId, templateName } = route.params || {};

    const [workoutName, setWorkoutName] = useState(templateName || 'New Template');
    const [exercises, setExercises] = useState<{ id: number, name: string, type: 'weight' | 'time', order: number }[]>([]);
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        if (templateId) {
            loadTemplateExercises();
        }
    }, [templateId]);

    const loadTemplateExercises = async () => {
        const result = await db.getAllAsync<{ id: number, name: string, type: 'weight' | 'time', order_index: number }>(
            `SELECT e.id, e.name, e.type, we.order_index
             FROM workout_exercises we
             JOIN exercises e ON we.exercise_id = e.id
             WHERE we.workout_id = ?
             ORDER BY we.order_index ASC`,
            [templateId]
        );
        setExercises(result.map(r => ({ ...r, order: r.order_index })));
    };

    const handleAddExercise = async (ex: { id: number, name: string, type: 'weight' | 'time' }) => {
        // Optimistic update
        const newOrder = exercises.length + 1;
        setExercises([...exercises, { ...ex, order: newOrder }]);
        // Save to DB immediately if existing template
        if (templateId) {
            await WorkoutRepository.addExerciseToWorkout(templateId, ex.id, newOrder);
        }
        setModalVisible(false);
    };

    const handleDeleteExercise = async (exerciseId: number) => {

        Alert.alert("Remove Exercise", "Remove this exercise from the plan?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Remove",
                style: "destructive",
                onPress: async () => {
                    if (templateId) {
                        await db.runAsync('DELETE FROM workout_exercises WHERE workout_id = ? AND exercise_id = ?', [templateId, exerciseId]);
                        loadTemplateExercises();
                    } else {
                        setExercises(exercises.filter(e => e.id !== exerciseId));
                    }
                }
            }
        ]);
    };

    // For a planner, we might want to capture target Sets/Reps too.
    // The WorkoutExerciseCard is designed for "logging", not "planning".
    // We might need a "PlannedExerciseCard" or adapt the existing one.
    // For now, let's reuse the card but perhaps in a "read-only" or "config" mode?
    // Actually, user wants to "Plan and structure", meaning defining target sets.
    // This requires a schema update to store "planned_sets" or similar.
    // Given the constraints, let's stick to list of exercises for now, or use the card to input "Target" values?
    // User said: "as saved set and rep in the template will be applied directly to the workout".
    // This implies we DO save sets/reps to the template.
    // So 'WorkoutExerciseCard' should be able to load sets from the template workout ID.
    // Since we are reusing the 'sets' table, we can just let them log sets against the template workout!

    return (
        <ScreenContainer>
            <Row className="justify-between mb-4 items-center">
                <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
                    <Feather name="arrow-left" size={24} color="black" />
                </TouchableOpacity>
                <Typography variant="subheading">{workoutName}</Typography>
                <View className="w-8" />
            </Row>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {exercises.map((ex, index) => (
                    <View key={`${ex.id}-${index}`} className="relative">
                        {/* We need a way to pass the workoutId (templateId) to the card so it loads/saves sets for THIS template */}
                        {/* Currently WorkoutExerciseCard takes exerciseId but NOT workoutId. It loads "latest set". */}
                        {/* We need to refactor WorkoutExerciseCard to accept a workoutId context. */}

                        <WorkoutExerciseCard
                            exerciseId={ex.id}
                            exerciseName={ex.name}
                            exerciseType={ex.type}
                            workoutId={templateId}
                        />
                        <TouchableOpacity
                            onPress={() => handleDeleteExercise(ex.id)}
                            className="absolute top-4 right-4 z-10 p-2 bg-gray-100 rounded-full dark:bg-gray-800"
                        >
                            <Feather name="x" size={16} color="red" />
                        </TouchableOpacity>
                    </View>
                ))}

                <Button
                    label="+ Add Exercise"
                    variant="secondary"
                    onPress={() => setModalVisible(true)}
                    className="mt-4 mb-32"
                />
            </ScrollView>

            <AddExerciseModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onSelect={handleAddExercise}
            />
        </ScreenContainer>
    );
}
