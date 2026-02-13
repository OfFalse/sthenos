import { db } from './database';

export const ExerciseRepository = {
    getLatestSet: async (exerciseId: number) => {
        try {
            const result = await db.getAllAsync<{ reps: number, weight: number, time_seconds?: number }>(
                `SELECT s.reps, s.weight, s.time_seconds
         FROM sets s
         JOIN workout_exercises we ON s.workout_exercise_id = we.id
         WHERE we.exercise_id = ? AND s.completed = 1
         ORDER BY s.timestamp DESC
         LIMIT 1`,
                [exerciseId]
            );
            return result[0] || null;
        } catch (error) {
            console.error('Failed to fetch latest set:', error);
            return null;
        }
    },

    getExercises: async (filter?: { muscle?: string }) => {
        try {
            let query = 'SELECT * FROM exercises';
            let params: any[] = [];

            if (filter?.muscle) {
                // Determine sort order: Primary muscle match gets priority (0), then Secondary (1)
                query += ` WHERE primary_muscle = ? OR secondary_muscles LIKE ? 
                           ORDER BY CASE WHEN primary_muscle = ? THEN 0 ELSE 1 END, name ASC`;
                params.push(filter.muscle, `%${filter.muscle}%`, filter.muscle);
            } else {
                query += ' ORDER BY name ASC';
            }

            return await db.getAllAsync<{ id: number, name: string, type: 'weight' | 'time', primary_muscle: string, secondary_muscles: string }>(query, params);
        } catch (error) {
            console.error('Failed to get exercises:', error);
            return [];
        }
    },

    seedExercises: async () => {
        const defaultExercises = [
            { name: "Barbell Back Squat", type: "weight", primary: "Quadriceps", secondary: "Gluteus Maximus, Hamstrings, Erector Spinae" },
            { name: "Conventional Deadlift", type: "weight", primary: "Posterior Chain (Hamstrings/Glutes)", secondary: "Erector Spinae, Trapezius, Forearms" },
            { name: "Barbell Bench Press", type: "weight", primary: "Pectoralis Major", secondary: "Anterior Deltoids, Triceps Brachii" },
            { name: "Overhead Press", type: "weight", primary: "Deltoids", secondary: "Triceps Brachii, Upper Pectoralis, Core" },
            { name: "Pull-Ups", type: "weight", primary: "Latissimus Dorsi", secondary: "Biceps Brachii, Rhomboids, Lower Trapezius" },
            { name: "Running (Treadmill)", type: "time", primary: "Cardiovascular System", secondary: "Quadriceps, Hamstrings, Gastrocnemius" },
            { name: "Barbell Bent Over Row", type: "weight", primary: "Latissimus Dorsi", secondary: "Rhomboids, Rear Deltoids, Biceps Brachii" },
            { name: "Romanian Deadlift", type: "weight", primary: "Hamstrings", secondary: "Gluteus Maximus, Erector Spinae" },
            { name: "Dumbbell Lateral Raise", type: "weight", primary: "Lateral Deltoids", secondary: "Trapezius" },
            { name: "Plank", type: "time", primary: "Rectus Abdominis", secondary: "Obliques, Transverse Abdominis, Serratus Anterior" },
            { name: "Rowing Machine", type: "time", primary: "Cardiovascular System", secondary: "Latissimus Dorsi, Legs, Core" },
            { name: "Bulgarian Split Squat", type: "weight", primary: "Quadriceps", secondary: "Gluteus Maximus, Adductor Magnus" },
            { name: "Incline Dumbbell Press", type: "weight", primary: "Upper Pectoralis Major", secondary: "Anterior Deltoids, Triceps Brachii" },
            { name: "Dips", type: "weight", primary: "Triceps Brachii", secondary: "Pectoralis Major, Anterior Deltoids" },
            { name: "Face Pulls", type: "weight", primary: "Rear Deltoids", secondary: "Trapezius, Infraspinatus, Teres Minor" },
            { name: "Leg Press", type: "weight", primary: "Quadriceps", secondary: "Gluteus Maximus, Hamstrings" },
            { name: "Hamstring Curl (Seated or Lying)", type: "weight", primary: "Hamstrings", secondary: "Gastrocnemius" },
            { name: "Lat Pulldown", type: "weight", primary: "Latissimus Dorsi", secondary: "Biceps Brachii, Teres Major" },
            { name: "Barbell Bicep Curl", type: "weight", primary: "Biceps Brachii", secondary: "Brachialis, Brachioradialis" },
            { name: "Cable Tricep Pushdown", type: "weight", primary: "Triceps Brachii", secondary: "Anconeus" },
            { name: "Goblet Squat", type: "weight", primary: "Quadriceps", secondary: "Gluteus Maximus, Core" },
            { name: "Stationary Bike", type: "time", primary: "Cardiovascular System", secondary: "Quadriceps, Hamstrings" },
            { name: "Dumbbell Lunges", type: "weight", primary: "Quadriceps", secondary: "Gluteus Maximus, Hamstrings" },
            { name: "Cable Flyes", type: "weight", primary: "Pectoralis Major", secondary: "Anterior Deltoids" },
            { name: "Arnold Press", type: "weight", primary: "Anterior Deltoids", secondary: "Lateral Deltoids, Triceps Brachii" },
            { name: "Walking Lunges", type: "weight", primary: "Gluteus Maximus", secondary: "Quadriceps, Hamstrings, Core" },
            { name: "Russian Twists", type: "weight", primary: "Obliques", secondary: "Rectus Abdominis" },
            { name: "Calf Raises (Standing)", type: "weight", primary: "Gastrocnemius", secondary: "Soleus" },
            { name: "Box Jumps", type: "time", primary: "Fast-Twitch Muscle Fibres (Legs)", secondary: "Gluteus Maximus, Quadriceps" },
            { name: "Burpees", type: "time", primary: "Full Body/Cardiovascular", secondary: "Pectoralis Major, Quadriceps, Core" },
            { name: "Farmers Walk", type: "time", primary: "Forearms (Grip)", secondary: "Trapezius, Core, Legs" },
            { name: "Hanging Leg Raises", type: "weight", primary: "Rectus Abdominis", secondary: "Hip Flexors, Forearms" },
            { name: "Elliptical Trainer", type: "time", primary: "Cardiovascular System", secondary: "Quadriceps, Gluteus Maximus, Arms" },
            { name: "Hammer Curls", type: "weight", primary: "Brachioradialis", secondary: "Biceps Brachii, Brachialis" },
            { name: "Skull Crushers", type: "weight", primary: "Triceps Brachii", secondary: "Anconeus" },
            { name: "Leg Extensions", type: "weight", primary: "Quadriceps", secondary: "None" },
            { name: "Glute Bridges", type: "weight", primary: "Gluteus Maximus", secondary: "Hamstrings, Core" },
            { name: "Pec Deck Machine", type: "weight", primary: "Pectoralis Major", secondary: "Anterior Deltoids" },
            { name: "T-Bar Row", type: "weight", primary: "Latissimus Dorsi", secondary: "Rhomboids, Trapezius, Biceps" },
            { name: "Stair Climber", type: "time", primary: "Cardiovascular System", secondary: "Gluteus Maximus, Quadriceps, Calves" },
            { name: "Battle Ropes", type: "time", primary: "Full Body/Cardiovascular", secondary: "Deltoids, Core, Forearms" },
            { name: "Kettlebell Swings", type: "weight", primary: "Posterior Chain", secondary: "Core, Deltoids, Gluteus Maximus" },
            { name: "Chest-Supported Row", type: "weight", primary: "Rhomboids", secondary: "Latissimus Dorsi, Rear Deltoids" },
            { name: "Preacher Curls", type: "weight", primary: "Biceps Brachii (Short Head)", secondary: "Brachialis" },
            { name: "Front Squat", type: "weight", primary: "Quadriceps", secondary: "Core, Upper Back, Gluteus Maximus" },
            { name: "Mountain Climbers", type: "time", primary: "Core", secondary: "Shoulders, Cardiovascular System" },
            { name: "Hack Squat Machine", type: "weight", primary: "Quadriceps", secondary: "Gluteus Maximus" },
            { name: "Seated Cable Row", type: "weight", primary: "Latissimus Dorsi", secondary: "Rhomboids, Trapezius, Forearms" },
            { name: "Upright Row", type: "weight", primary: "Lateral Deltoids", secondary: "Trapezius, Biceps" }
        ];

        for (const ex of defaultExercises) {
            const exists = await db.getFirstAsync<{ id: number }>(
                'SELECT id FROM exercises WHERE name = ?',
                [ex.name]
            );
            if (!exists) {
                await db.runAsync(
                    'INSERT INTO exercises (name, type, primary_muscle, secondary_muscles) VALUES (?, ?, ?, ?)',
                    [ex.name, ex.type, ex.primary, ex.secondary]
                );
            }
        }
    }
};

export const UserStatsRepository = {
    logWeight: async (weight: number, notes?: string) => {
        try {
            await db.runAsync('INSERT INTO user_stats (weight, notes) VALUES (?, ?)', [weight, notes ?? null]);
        } catch (error) {
            console.error('Failed to log weight:', error);
        }
    },

    getLatestWeight: async () => {
        try {
            const result = await db.getAllAsync<{ weight: number, date: string }>(
                'SELECT weight, date FROM user_stats ORDER BY date DESC LIMIT 1'
            );
            return result[0] || null;
        } catch (error) {
            console.error('Failed to get latest weight:', error);
            return null;
        }
    },

    getWeightHistory: async () => {
        try {
            return await db.getAllAsync<{ id: number, weight: number, date: string, notes: string }>(
                'SELECT * FROM user_stats ORDER BY date DESC'
            );
        } catch (error) {
            console.error('Failed to get weight history:', error);
            return [];
        }
    }
};

export const WorkoutRepository = {
    createWorkout: async (name: string) => {
        const result = await db.runAsync(
            `INSERT INTO workouts (name) VALUES (?)`,
            [name]
        );
        return result.lastInsertRowId;
    },

    addExerciseToWorkout: async (workoutId: number, exerciseId: number, order: number) => {
        const result = await db.runAsync(
            `INSERT INTO workout_exercises (workout_id, exercise_id, order_index) VALUES (?,?,?)`,
            [workoutId, exerciseId, order]
        );
        return result.lastInsertRowId;
    },

    saveSet: async (workoutExerciseId: number, setNumber: number, reps: number, weight: number, completed: boolean) => {
        // Upsert logic could be complex, assuming update or insert based on ID if we had it.
        // Simplifying to insert for now, real app would update row.
        // Actually, UI probably needs an ID for the set.
        // Let's assume we insert a new set record or update it.
        // For now, simple insert to log it.
        await db.runAsync(
            `INSERT INTO sets (workout_exercise_id, set_number, reps, weight, completed) VALUES (?, ?, ?, ?, ?)`,
            [workoutExerciseId, setNumber, reps, weight, completed ? 1 : 0]
        );
    },

    getStreak: async () => {
        try {
            // Get all unique dates of completed workouts, ordered by date descending
            const result = await db.getAllAsync<{ date: string }>(
                `SELECT DISTINCT date(date) as date 
                 FROM workouts 
                 WHERE status = 'completed' 
                 ORDER BY date DESC`
            );

            if (result.length === 0) return 0;

            let streak = 0;
            const today = new Date().toISOString().split('T')[0];
            const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

            // Check if the most recent workout was today or yesterday to start the streak
            const lastWorkoutDate = result[0].date;

            // If the last workout was before yesterday, streak is broken (0), unless we want to show the *previous* streak? 
            // Usually streak implies "current streak". If you didn't work out today or yesterday, it's 0.
            if (lastWorkoutDate !== today && lastWorkoutDate !== yesterday) {
                return 0;
            }

            // Simple consecutive day check
            // Note: This logic assumes dates are 'YYYY-MM-DD' from SQLite `date()` function
            let currentDate = new Date(lastWorkoutDate);

            for (let i = 0; i < result.length; i++) {
                const dbDate = result[i].date;
                const checkDate = currentDate.toISOString().split('T')[0];

                if (dbDate === checkDate) {
                    streak++;
                    // Move expected previous date back by one day
                    currentDate.setDate(currentDate.getDate() - 1);
                } else {
                    break;
                }
            }
            return streak;
        } catch (error) {
            console.error('Failed to get streak:', error);
            return 0;
        }
    },

    getRecentWorkouts: async (limit: number = 5) => {
        try {
            // Fetch recent completed workouts with a count of exercises
            const result = await db.getAllAsync<{ id: number, name: string, date: string, exerciseCount: number }>(
                `SELECT w.id, w.name, w.date, COUNT(we.id) as exerciseCount
                 FROM workouts w
                 LEFT JOIN workout_exercises we ON w.id = we.workout_id
                 WHERE w.status = 'completed'
                 GROUP BY w.id
                 ORDER BY w.date DESC
                 LIMIT ?`,
                [limit]
            );
            return result;
        } catch (error) {
            console.error('Failed to get recent workouts:', error);
            return [];
        }
    }
};
