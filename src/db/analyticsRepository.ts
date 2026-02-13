import { db } from './database';

export const AnalyticsRepository = {
    getWeeklyStats: async () => {
        try {
            // Calculate start of the week (Monday)
            const now = new Date();
            const day = now.getDay();
            const diff = now.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
            const monday = new Date(now.setDate(diff)).toISOString().split('T')[0];

            // 1. Get Workouts Completed this week
            const workoutsResult = await db.getAllAsync<{ count: number }>(
                `SELECT COUNT(*) as count FROM workouts 
                 WHERE status = 'completed' AND date(date) >= ?`,
                [monday]
            );
            const workoutsCompleted = workoutsResult[0]?.count || 0;

            // 2. Get Total Volume this week (sum of weight * reps for all completed sets)
            // We join sets -> workout_exercises -> workouts to filter by workout date
            // Note: Schema sets has timestamp, but safer to use workout date to align with "workouts completed"
            const volumeResult = await db.getAllAsync<{ volume: number }>(
                `SELECT SUM(s.reps * s.weight) as volume
                 FROM sets s
                 JOIN workout_exercises we ON s.workout_exercise_id = we.id
                 JOIN workouts w ON we.workout_id = w.id
                 WHERE s.completed = 1 AND w.status = 'completed' AND date(w.date) >= ?`,
                [monday]
            );
            const totalVolume = volumeResult[0]?.volume || 0;

            return {
                workoutsCompleted,
                totalVolume
            };
        } catch (error) {
            console.error('Failed to fetch weekly stats:', error);
            return { workoutsCompleted: 0, totalVolume: 0 };
        }
    },

    // Keeping the chart data method for the Analytics tab, though we might want to update it to be real too later
    getWeeklyVolume: async () => {
        try {
            // Mock query for now as we don't have much data
            // In real app: Group by date, sum(reps * weight)
            // const result = await db.getAllAsync(...) 

            // Return dummy data for visualization
            return {
                labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
                datasets: [
                    {
                        data: [2000, 4500, 2800, 8000, 9900, 4300, 5000]
                    }
                ]
            };
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
            return null;
        }
    }
};
