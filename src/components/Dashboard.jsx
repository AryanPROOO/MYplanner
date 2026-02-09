import React, { useState, useEffect, useRef } from 'react';
import styles from './Dashboard.module.css';
import { Calendar as CalendarIcon, BookOpen, Gamepad2 } from 'lucide-react';
import Planner from './Planner';
import FaceTracker from './FaceTracker';
import AlarmModal from './AlarmModal';
import Calendar from './Calendar';
import TaskTimer from './TaskTimer';
import StatsPanel from './StatsPanel';

const Dashboard = () => {
    const [time, setTime] = useState(new Date());
    // Lift tasks state up to Dashboard so we can use it in useAlarm
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : [];
    });
    const [alarmTask, setAlarmTask] = useState(null);
    const [timerTask, setTimerTask] = useState(null);
    const audioRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3')); // Sound Effect

    // Alarm Check Logic
    useEffect(() => {
        const checkInterval = setInterval(() => {
            const now = new Date();
            const currentHours = now.getHours();
            const currentMinutes = now.getMinutes();

            tasks.forEach(task => {
                if (!task.time || task.completed || task.alarmTriggered) return;

                const [tHours, tMinutes] = task.time.split(':').map(Number);

                if (currentHours === tHours && currentMinutes === tMinutes) {
                    // Trigger Alarm
                    setAlarmTask(task);

                    // Mark as triggered specifically for this time to avoid re-triggering immediately
                    const updatedTasks = tasks.map(t =>
                        t.id === task.id ? { ...t, alarmTriggered: true } : t
                    );
                    setTasks(updatedTasks);

                    // Play Sound
                    audioRef.current.loop = true;
                    audioRef.current.play().catch(e => console.error("Audio failed", e));
                }
            });
        }, 1000); // Check every second for responsiveness

        return () => clearInterval(checkInterval);
    }, [tasks]);

    const dismissAlarm = () => {
        setAlarmTask(null);
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
    };

    const startTimer = () => {
        setTimerTask(alarmTask);
        dismissAlarm();
    };

    const handleTimerComplete = (elapsedSeconds) => {
        // Mark task as completed
        if (timerTask) {
            setTasks(prev => prev.map(t =>
                t.id === timerTask.id ? { ...t, completed: true } : t
            ));
        }
        // Add to study time (convert seconds to minutes)
        const minutes = Math.floor(elapsedSeconds / 60);
        if (minutes > 0) {
            setStudyTime(prev => prev + minutes);
        }
    };

    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    const [studyTime, setStudyTime] = useState(() => {
        return parseInt(localStorage.getItem('studyTime') || '0');
    });
    const [alertCount, setAlertCount] = useState(() => {
        return parseInt(localStorage.getItem('alertCount') || '0');
    });
    const [streak, setStreak] = useState(() => {
        const saved = localStorage.getItem('streakData');
        if (saved) {
            const { count, lastDate } = JSON.parse(saved);
            const today = new Date().toDateString();
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            if (lastDate === today || lastDate === yesterday) return count;
        }
        return 0;
    });

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        localStorage.setItem('studyTime', studyTime.toString());
    }, [studyTime]);

    useEffect(() => {
        localStorage.setItem('alertCount', alertCount.toString());
    }, [alertCount]);

    // Update streak when tasks are completed
    useEffect(() => {
        const completedToday = tasks.filter(t => t.completed && t.date === new Date().toISOString().split('T')[0]).length;
        if (completedToday > 0) {
            const today = new Date().toDateString();
            const saved = localStorage.getItem('streakData');
            if (saved) {
                const { lastDate } = JSON.parse(saved);
                if (lastDate !== today) {
                    const yesterday = new Date(Date.now() - 86400000).toDateString();
                    const newStreak = lastDate === yesterday ? streak + 1 : 1;
                    setStreak(newStreak);
                    localStorage.setItem('streakData', JSON.stringify({ count: newStreak, lastDate: today }));
                }
            } else {
                setStreak(1);
                localStorage.setItem('streakData', JSON.stringify({ count: 1, lastDate: today }));
            }
        }
    }, [tasks, streak]);

    const handleAlertTriggered = () => {
        setAlertCount(prev => prev + 1);
    };

    const handleStudyTimeUpdate = (minutes) => {
        setStudyTime(prev => prev + minutes);
    };

    const formatStudyTime = (minutes) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}h ${m}m`;
    };

    return (
        <div className={styles.container}>
            <AlarmModal task={alarmTask} onDismiss={dismissAlarm} onStartTimer={startTimer} />
            {timerTask && (
                <TaskTimer
                    task={timerTask}
                    onComplete={handleTimerComplete}
                    onClose={() => setTimerTask(null)}
                />
            )}

            <header className={styles.header}>
                <div className={styles.greeting}>
                    <h1>Good {time.getHours() < 12 ? 'Morning' : time.getHours() < 18 ? 'Afternoon' : 'Evening'}</h1>
                    <p className={styles.date}>{time.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <p className={styles.time}>{time.toLocaleTimeString()}</p>
                </div>
            </header>

            <div className={styles.grid}>
                {/* Calendar Section - Full Width */}
                <div className={`${styles.card} ${styles.fullWidth}`}>
                    <div className={styles.cardHeader}>
                        <CalendarIcon size={20} />
                        <h2>Calendar</h2>
                    </div>
                    <div className={styles.cardContent}>
                        <Calendar tasks={tasks} setTasks={setTasks} />
                    </div>
                </div>

                {/* Today's Tasks Section */}
                <div className={styles.card}>
                    <div className={styles.cardHeader}>
                        <CalendarIcon size={20} />
                        <h2>Today's Plan</h2>
                    </div>
                    <div className={styles.cardContent}>
                        <Planner tasks={tasks} setTasks={setTasks} />
                    </div>
                </div>

                {/* Face Tracker & Focus Mode */}
                <div className={styles.card}>
                    <div className={styles.cardHeader}>
                        <BookOpen size={20} />
                        <h2>Focus Mode</h2>
                    </div>
                    <FaceTracker
                        onAlertTriggered={handleAlertTriggered}
                        onStudyTimeUpdate={handleStudyTimeUpdate}
                    />
                </div>

                {/* Stats Section - Gamified */}
                <div className={styles.card}>
                    <div className={styles.cardHeader}>
                        <Gamepad2 size={20} />
                        <h2>Your Progress</h2>
                    </div>
                    <StatsPanel
                        studyTime={studyTime}
                        alertCount={alertCount}
                        tasksCompleted={tasks.filter(t => t.completed).length}
                        streak={streak}
                    />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
