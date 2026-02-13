import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SessionState {
    elapsedSeconds: number;
    isSessionActive: boolean;
    isPaused: boolean;
    currentWorkoutId: number | null;

    // Inter-set Timer (Ephemeral)
    interSetTimerSeconds: number | null;
    interSetTimerInitialDuration: number | null;

    // Actions
    startSession: (workoutId?: number) => void;
    pauseSession: () => void;
    resumeSession: () => void;
    endSession: () => void;
    tickSession: () => void;

    startInterSetTimer: (duration: number) => void;
    tickInterSetTimer: () => void;
    clearInterSetTimer: () => void;
    adjustInterSetTimer: (seconds: number) => void;
}

export const useSessionStore = create<SessionState>()(
    persist(
        (set, get) => ({
            elapsedSeconds: 0,
            isSessionActive: false,
            isPaused: false,
            currentWorkoutId: null,
            interSetTimerSeconds: null,
            interSetTimerInitialDuration: null,

            startSession: (workoutId) => set({
                isSessionActive: true,
                isPaused: false,
                elapsedSeconds: 0,
                currentWorkoutId: workoutId ?? null
            }),

            pauseSession: () => set({ isPaused: true }),
            resumeSession: () => set({ isPaused: false }),

            endSession: () => set({
                isSessionActive: false,
                isPaused: false,
                elapsedSeconds: 0,
                currentWorkoutId: null,
                interSetTimerSeconds: null
            }),

            tickSession: () => {
                const { isSessionActive, isPaused } = get();
                if (isSessionActive && !isPaused) {
                    set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 }));
                }
            },

            startInterSetTimer: (duration) => set({
                interSetTimerSeconds: duration,
                interSetTimerInitialDuration: duration
            }),

            tickInterSetTimer: () => {
                const { interSetTimerSeconds } = get();
                if (interSetTimerSeconds !== null && interSetTimerSeconds > 0) {
                    set({ interSetTimerSeconds: interSetTimerSeconds - 1 });
                } else if (interSetTimerSeconds === 0) {
                    set({ interSetTimerSeconds: null });
                    // Timer finished logic (audio/haptics) handles side-effects
                }
            },

            clearInterSetTimer: () => set({ interSetTimerSeconds: null, interSetTimerInitialDuration: null }),

            adjustInterSetTimer: (seconds) => {
                const { interSetTimerSeconds } = get();
                if (interSetTimerSeconds !== null) {
                    const newTime = Math.max(0, interSetTimerSeconds + seconds);
                    set({ interSetTimerSeconds: newTime });
                }
            },
        }),
        {
            name: 'sthenos-session-storage-v2',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                elapsedSeconds: state.elapsedSeconds,
                isSessionActive: state.isSessionActive,
                currentWorkoutId: state.currentWorkoutId,
                // Inter-set timer is ephemeral, maybe we don't persist it? 
                // Or if app crashes, we want to restore it? 
                // The prompt says "Inter-set Timer: An ephemeral countdown state."
                // But "Stop Clock... persisted... to allow session recovery".
                // Let's persist basic session data.
            }),
        }
    )
);
