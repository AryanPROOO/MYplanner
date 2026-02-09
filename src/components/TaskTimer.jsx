import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import styles from './TaskTimer.module.css';
import { Play, Pause, Square, Clock } from 'lucide-react';

const TaskTimer = ({ task, onComplete, onClose }) => {
    const [isRunning, setIsRunning] = useState(true);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [targetMinutes, setTargetMinutes] = useState(25); // Default Pomodoro style

    useEffect(() => {
        let interval = null;
        if (isRunning) {
            interval = setInterval(() => {
                setElapsedSeconds(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRunning]);

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) {
            return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const getProgress = () => {
        const targetSeconds = targetMinutes * 60;
        return Math.min((elapsedSeconds / targetSeconds) * 100, 100);
    };

    const getRemainingTime = () => {
        const targetSeconds = targetMinutes * 60;
        const remaining = Math.max(targetSeconds - elapsedSeconds, 0);
        return formatTime(remaining);
    };

    const handleComplete = () => {
        onComplete(elapsedSeconds);
        onClose();
    };

    const progress = getProgress();
    const isOvertime = elapsedSeconds > targetMinutes * 60;

    return ReactDOM.createPortal(
        <div className={styles.overlay}>
            <div className={styles.timerCard}>
                <div className={styles.header}>
                    <Clock size={20} />
                    <span>Task Timer</span>
                </div>

                <h2 className={styles.taskTitle}>{task?.title}</h2>

                {/* Progress Ring */}
                <div className={styles.progressContainer}>
                    <svg className={styles.progressRing} viewBox="0 0 120 120">
                        <circle
                            className={styles.progressBg}
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            strokeWidth="8"
                        />
                        <circle
                            className={`${styles.progressBar} ${isOvertime ? styles.overtime : ''}`}
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            strokeWidth="8"
                            strokeDasharray={`${2 * Math.PI * 54}`}
                            strokeDashoffset={`${2 * Math.PI * 54 * (1 - progress / 100)}`}
                        />
                    </svg>
                    <div className={styles.timeDisplay}>
                        <span className={styles.elapsed}>{formatTime(elapsedSeconds)}</span>
                        <span className={styles.label}>elapsed</span>
                    </div>
                </div>

                {/* Stats */}
                <div className={styles.stats}>
                    <div className={styles.statItem}>
                        <span className={styles.statValue}>{getRemainingTime()}</span>
                        <span className={styles.statLabel}>{isOvertime ? 'Overtime' : 'Remaining'}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statValue}>{Math.round(progress)}%</span>
                        <span className={styles.statLabel}>Progress</span>
                    </div>
                </div>

                {/* Target Time Selector */}
                <div className={styles.targetSelector}>
                    <span>Target:</span>
                    {[15, 25, 45, 60].map(mins => (
                        <button
                            key={mins}
                            className={`${styles.targetBtn} ${targetMinutes === mins ? styles.active : ''}`}
                            onClick={() => setTargetMinutes(mins)}
                        >
                            {mins}m
                        </button>
                    ))}
                </div>

                {/* Controls */}
                <div className={styles.controls}>
                    <button
                        onClick={() => setIsRunning(!isRunning)}
                        className={styles.controlBtn}
                    >
                        {isRunning ? <Pause size={24} /> : <Play size={24} />}
                        {isRunning ? 'Pause' : 'Resume'}
                    </button>
                    <button
                        onClick={handleComplete}
                        className={`${styles.controlBtn} ${styles.completeBtn}`}
                    >
                        <Square size={24} />
                        Complete Task
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default TaskTimer;
