import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState {
    unitSystem: 'metric' | 'imperial';
    defaultRestSeconds: number;
    toggleUnitSystem: () => void;
    setDefaultRestSeconds: (seconds: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            unitSystem: 'metric',
            defaultRestSeconds: 60,
            toggleUnitSystem: () => set((state) => ({
                unitSystem: state.unitSystem === 'metric' ? 'imperial' : 'metric'
            })),
            setDefaultRestSeconds: (seconds) => set({ defaultRestSeconds: seconds }),
        }),
        {
            name: 'sthenos-settings-storage-v2',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
