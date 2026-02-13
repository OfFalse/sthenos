import React, { useState, useCallback } from 'react';
import { View, FlatList, RefreshControl } from 'react-native';
import { ScreenContainer } from '../components/atoms/Layout';
import { Typography } from '../components/atoms/Typography';
import { WorkoutHistoryItem } from '../components/molecules/WorkoutHistoryItem';
import { WorkoutRepository } from '../db/repositories';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/atoms/Button';

export default function HistoryScreen() {
    const navigation = useNavigation<any>();
    const [workouts, setWorkouts] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        // Fetch last 50 workouts for history
        const data = await WorkoutRepository.getRecentWorkouts(50);
        setWorkouts(data);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    return (
        <ScreenContainer className="pt-4 px-0 bg-background-light dark:bg-background-dark">
            <View className="px-4 mb-4 flex-row items-center justify-between">
                <Button
                    variant="ghost"
                    size="sm"
                    label="Back"
                    onPress={() => navigation.goBack()}
                    className="pl-0"
                />
                <Typography variant="heading">History</Typography>
                <View className="w-10" />
            </View>

            <FlatList
                data={workouts}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10deae" />}
                renderItem={({ item }) => (
                    <WorkoutHistoryItem
                        name={item.name || "Untitled Workout"}
                        date={item.date}
                        exerciseCount={item.exerciseCount}
                    />
                )}
                ListEmptyComponent={
                    <View className="items-center justify-center flex-1 py-12 opacity-50">
                        <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
                        <Typography variant="body" className="mt-4 text-center text-gray-500">No workout history yet.</Typography>
                        <Button
                            label="Start First Workout"
                            variant="primary"
                            className="mt-6"
                            onPress={() => navigation.navigate('LiveSession')}
                        />
                    </View>
                }
            />
        </ScreenContainer>
    );
}
