import * as SQLite from 'expo-sqlite';
import { SCHEMA } from './schema';

export const db = SQLite.openDatabaseSync('sthenos.db');

// Helper to wait
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const initDatabase = async () => {
    // Initial short delay to let things settle
    await wait(1000); // Increased to 1000ms
    console.log('[DEBUG] Starting initDatabase (v2)...');

    let retries = 5;
    let delay = 500;

    while (retries > 0) {
        try {
            try {
                // Try to enable WAL mode
                // await db.execAsync('PRAGMA journal_mode = WAL'); 
                // Commenting out WAL mode as it causes locking issues during development HMR
            } catch (e) {
                console.warn('Failed to set WAL mode (SHOULD NOT HARD WRN)', e);
            }
            try {
                // await db.execAsync('PRAGMA foreign_keys = ON');
            } catch (e) {
                console.warn('Failed to set foreign keys', e);
            }

            for (const statement of SCHEMA) {
                await db.execAsync(statement);
            }

            // Migration: Add columns to 'exercises' if they don't exist
            const exerciseInfo = await db.getAllAsync<{ name: string }>('PRAGMA table_info(exercises)');
            const existingColumns = exerciseInfo.map(c => c.name);

            if (!existingColumns.includes('primary_muscle')) {
                await db.execAsync('ALTER TABLE exercises ADD COLUMN primary_muscle TEXT');
            }
            if (!existingColumns.includes('secondary_muscles')) {
                await db.execAsync('ALTER TABLE exercises ADD COLUMN secondary_muscles TEXT');
            }
            // 'type' column check - although schema has it, old dbs might not
            if (!existingColumns.includes('type')) {
                await db.execAsync("ALTER TABLE exercises ADD COLUMN type TEXT NOT NULL DEFAULT 'weight'");
            }

            // Templates Migration for workouts
            const workoutInfo = await db.getAllAsync<{ name: string }>('PRAGMA table_info(workouts)');
            const existingWorkoutCol = workoutInfo.map(c => c.name);
            if (!existingWorkoutCol.includes('is_template')) {
                await db.execAsync('ALTER TABLE workouts ADD COLUMN is_template INTEGER DEFAULT 0'); // Boolean
            }

            console.log('Database initialized successfully');
            return; // Success
        } catch (error) {
            console.error('Database initialization attempt failed:', error);
            retries--;
            if (retries === 0) {
                // Even if init fails, we might still want to let the app run if tables exist
                // But safest is to throw error and let restart handle it
                throw error;
            }
            await wait(delay);
            delay *= 2;
        }
    }
};
