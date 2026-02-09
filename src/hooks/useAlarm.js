import { useEffect } from 'react';

export const useAlarm = (tasks) => {
    useEffect(() => {
        // Request permission on mount
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        const checkAlarms = setInterval(() => {
            const now = new Date();
            const currentHours = now.getHours();
            const currentMinutes = now.getMinutes();

            tasks.forEach(task => {
                if (!task.time || task.completed || task.alarmTriggered) return;

                const [taskHours, taskMinutes] = task.time.split(':').map(Number);

                if (currentHours === taskHours && currentMinutes === taskMinutes) {
                    // Trigger Alarm
                    if (Notification.permission === 'granted') {
                        new Notification("Time for your task!", {
                            body: `It's time to: ${task.title}`,
                            icon: '/vite.svg'
                        });
                    } else {
                        alert(`ALARM: It's time to ${task.title}`);
                    }

                    // Play sound
                    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'); // Simple beep
                    audio.play().catch(e => console.log("Audio play failed", e));

                    // Mark as triggered (need to update task state in parent, 
                    // but for now this hook just triggers. Ideally we'd callback to disable it)
                }
            });
        }, 1000 * 60); // Check every minute

        return () => clearInterval(checkAlarms);
    }, [tasks]);
};
