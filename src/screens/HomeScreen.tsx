import React, { useState, useCallback } from 'react';
import { View, FlatList, RefreshControl, ScrollView, TouchableOpacity } from 'react-native';
import { ScreenContainer, Row, Card } from '../components/atoms/Layout';
import { Typography } from '../components/atoms/Typography';
import { Button } from '../components/atoms/Button';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSessionStore } from '../store/sessionStore';
import { WorkoutRepository, ExerciseRepository } from '../db/repositories';
import { AnalyticsRepository } from '../db/analyticsRepository';
import { StreakCard } from '../components/molecules/StreakCard';
import { StatCard } from '../components/molecules/StatCard';
import { WorkoutHistoryItem } from '../components/molecules/WorkoutHistoryItem';
import { Ionicons, Feather } from '@expo/vector-icons';

export default function HomeScreen() {
    const navigation = useNavigation<any>();
    const startSession = useSessionStore(state => state.startSession);
    const [refreshing, setRefreshing] = useState(false);

    const [streak, setStreak] = useState(0);
    const [weeklyStats, setWeeklyStats] = useState({ workoutsCompleted: 0, totalVolume: 0 });
    const [recentWorkouts, setRecentWorkouts] = useState<any[]>([]);

    const loadData = useCallback(async () => {
        const [streakData, statsData, recentData] = await Promise.all([
            WorkoutRepository.getStreak(),
            AnalyticsRepository.getWeeklyStats(),
            WorkoutRepository.getRecentWorkouts(5)
        ]);

        setStreak(streakData);
        setWeeklyStats(statsData);
        setRecentWorkouts(recentData);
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

    const handleStartSession = () => {
        startSession();
        navigation.navigate('LiveSession');
    };

    const formatVolume = (vol: number) => {
        return vol >= 1000 ? `${(vol / 1000).toFixed(1)}k` : `${vol}`;
    };

    // Greeting based on time of day
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <ScreenContainer className="pt-12 px-0 bg-background-light dark:bg-background-dark">
            <FlatList
                data={recentWorkouts}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10deae" />}
                ListHeaderComponent={
                    <View className="mb-6">
                        <View className="mb-6 flex-row justify-between items-center">
                            <View>
                                <Typography variant="caption" className="uppercase tracking-wider mb-1">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Typography>
                                <Typography variant="display" className="text-3xl">{getGreeting()}, Athlete</Typography>
                            </View>
                            <View className="flex-row gap-2">
                                <TouchableOpacity onPress={() => navigation.navigate('Settings')} className="p-2 bg-surface-light dark:bg-surface-dark rounded-full">
                                    <Feather name="settings" size={24} color="#10deae" />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => navigation.navigate('Settings')} className="p-2 bg-surface-light dark:bg-surface-dark rounded-full">
                                    <Ionicons name="settings-outline" size={24} color="#10deae" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View className="mb-6">
                            <StreakCard streak={streak} />
                        </View>

                        <Row className="gap-4 mb-8">
                            <StatCard
                                label="Workouts (Week)"
                                value={weeklyStats.workoutsCompleted}
                            />
                            <StatCard
                                label="Volume (Week)"
                                value={formatVolume(weeklyStats.totalVolume)}
                                subtext="kg moved"
                            />
                        </Row>

                        <View className="flex-row justify-between items-center mb-4">
                            <Typography variant="subheading">Recent Activity</Typography>
                            <Button
                                variant="ghost"
                                size="sm"
                                label="See All"
                                onPress={() => navigation.navigate('History')}
                            />
                        </View>
                    </View>
                }
                renderItem={({ item }) => (
                    <WorkoutHistoryItem
                        name={item.name || "Untitled Workout"}
                        date={item.date}
                        exerciseCount={item.exerciseCount}
                    />
                )}
                ListEmptyComponent={
                    <View className="items-center py-8 opacity-50">
                        <Ionicons name="fitness-outline" size={48} color="#9CA3AF" />
                        <Typography variant="body" className="mt-2 text-center text-gray-500">No recent activity</Typography>
                    </View>
                }
            />

            {/* Floating Action Button for Starting Workout */}
            <View className="absolute bottom-6 left-4 right-4 shadow-lg">
                <Button
                    label="Start Workout"
                    onPress={handleStartSession}
                    variant="primary"
                    size="lg"
                    className="shadow-lg"
                />
            </View>
        </ScreenContainer>
    );
}
