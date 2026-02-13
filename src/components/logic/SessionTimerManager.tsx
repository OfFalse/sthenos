import React, { useEffect } from 'react';
import { useSessionStore } from '../../store/sessionStore';

/**
 * Headless component that manages the session timer interval.
 * Should be mounted once at the root of the application (e.g. App.tsx).
 */
export function SessionTimerManager() {
    const { isSessionActive, isPaused, tickSession } = useSessionStore();

    useEffect(() => {
        let interval: NodeJS.Timeout;

        if (isSessionActive && !isPaused) {
            interval = setInterval(() => {
                tickSession();
            }, 1000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isSessionActive, isPaused, tickSession]);

    return null;
}
