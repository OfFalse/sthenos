import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Typography } from './atoms/Typography';
import { Button } from './atoms/Button';
import { useSessionStore } from '../store/sessionStore';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';

export default function InterSetTimer() {
    const { interSetTimerSeconds, tickInterSetTimer, clearInterSetTimer, adjustInterSetTimer } = useSessionStore();
    const [sound, setSound] = React.useState<Audio.Sound>();

    useEffect(() => {
        async function loadSound() {
            // placeholder for actual sound file
            // const { sound } = await Audio.Sound.createAsync(require('../../assets/chime.mp3'));
            // setSound(sound);
        }
        loadSound();
        return () => {
            sound?.unloadAsync();
        };
    }, []);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (interSetTimerSeconds !== null && interSetTimerSeconds > 0) {
            interval = setInterval(() => {
                tickInterSetTimer();
            }, 1000);
        } else if (interSetTimerSeconds === 0) {
            playFeedback();
            // Optional: Auto-clear or wait? Current logic waits for user to skip/close or logic elsewhere.
            // But if it reached 0, it stays at 0 until cleared?
            // The original code had specific logic, let's keep it simple or strictly follow previous behavior.
            // Previous behavior: clearInterSetTimer() called immediately.
            clearInterSetTimer();
        }
        return () => clearInterval(interval);
    }, [interSetTimerSeconds, tickInterSetTimer]);

    const playFeedback = async () => {
        // Heavier buzz for timer end
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        // if (sound) await sound.replayAsync();
    };

    if (interSetTimerSeconds === null) return null;

    const minutes = Math.floor(interSetTimerSeconds / 60);
    const seconds = (interSetTimerSeconds % 60).toString().padStart(2, '0');

    return (
        <View className="absolute bottom-0 left-0 right-0 bg-surface-light dark:bg-surface-dark border-t border-primary/30 shadow-2xl z-50 px-6 py-4 pb-8">
            <View className="flex-row items-center justify-between w-full">

                <Button
                    variant="secondary"
                    size="sm"
                    label="-15"
                    onPress={() => adjustInterSetTimer(-15)}
                    className="h-10 px-3"
                />

                <View className="items-center">
                    <Typography variant="display" color="primary" className="font-mono text-4xl">
                        {minutes}:{seconds}
                    </Typography>
                    <Typography variant="caption" className="text-[10px] uppercase text-gray-400 -mt-1">Rest</Typography>
                </View>

                <Button
                    variant="secondary"
                    size="sm"
                    label="+15"
                    onPress={() => adjustInterSetTimer(15)}
                    className="h-10 px-3"
                />

                <Button
                    variant="danger"
                    size="sm"
                    label="Skip"
                    onPress={clearInterSetTimer}
                    className="h-10 px-3"
                />
            </View>
        </View>
    );
}
