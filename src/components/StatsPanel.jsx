import React, { useState, useEffect } from 'react';
import styles from './StatsPanel.module.css';
import { Flame, Trophy, Zap, Star, TrendingUp, Target } from 'lucide-react';

const StatsPanel = ({ studyTime, alertCount, tasksCompleted, streak }) => {
    const [showLevelUp, setShowLevelUp] = useState(false);
    const [prevLevel, setPrevLevel] = useState(1);

    // XP Calculation: 10 XP per minute studied, 50 XP per task completed
    const totalXP = (studyTime * 10) + (tasksCompleted * 50);

    // Level calculation (exponential curve)
    const calculateLevel = (xp) => Math.floor(1 + Math.sqrt(xp / 100));
    const level = calculateLevel(totalXP);

    // XP for current level progress
    const xpForCurrentLevel = Math.pow(level - 1, 2) * 100;
    const xpForNextLevel = Math.pow(level, 2) * 100;
    const currentLevelXP = totalXP - xpForCurrentLevel;
    const xpNeeded = xpForNextLevel - xpForCurrentLevel;
    const progress = (currentLevelXP / xpNeeded) * 100;

    // Level up animation
    useEffect(() => {
        if (level > prevLevel) {
            setShowLevelUp(true);
            setTimeout(() => setShowLevelUp(false), 3000);
        }
        setPrevLevel(level);
    }, [level, prevLevel]);

    // Achievements
    const achievements = [
        { id: 'first_task', name: 'First Step', icon: '🎯', condition: tasksCompleted >= 1, desc: 'Complete 1 task' },
        { id: 'study_hour', name: 'Scholar', icon: '📚', condition: studyTime >= 60, desc: 'Study for 1 hour' },
        { id: 'streak_3', name: 'On Fire', icon: '🔥', condition: streak >= 3, desc: '3 day streak' },
        { id: 'level_5', name: 'Rising Star', icon: '⭐', condition: level >= 5, desc: 'Reach level 5' },
        { id: 'tasks_10', name: 'Achiever', icon: '🏆', condition: tasksCompleted >= 10, desc: 'Complete 10 tasks' },
        { id: 'focus_master', name: 'Focus Master', icon: '🧘', condition: alertCount <= 5 && studyTime >= 30, desc: 'Study 30min with few alerts' },
    ];

    const unlockedAchievements = achievements.filter(a => a.condition);

    const formatTime = (minutes) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return h > 0 ? `${h}h ${m}m` : `${m}m`;
    };

    return (
        <div className={styles.container}>
            {/* Level Up Animation */}
            {showLevelUp && (
                <div className={styles.levelUpOverlay}>
                    <div className={styles.levelUpCard}>
                        <Star className={styles.levelUpIcon} size={64} />
                        <h2>Level Up!</h2>
                        <p>You reached Level {level}</p>
                    </div>
                </div>
            )}

            {/* Level & XP Bar */}
            <div className={styles.levelSection}>
                <div className={styles.levelBadge}>
                    <span className={styles.levelNumber}>{level}</span>
                    <span className={styles.levelLabel}>LVL</span>
                </div>
                <div className={styles.xpInfo}>
                    <div className={styles.xpHeader}>
                        <span className={styles.xpLabel}>
                            <Zap size={14} /> {totalXP.toLocaleString()} XP
                        </span>
                        <span className={styles.xpProgress}>{currentLevelXP}/{xpNeeded} to next</span>
                    </div>
                    <div className={styles.xpBar}>
                        <div
                            className={styles.xpFill}
                            style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={`${styles.statIcon} ${styles.study}`}>
                        <TrendingUp size={20} />
                    </div>
                    <div className={styles.statInfo}>
                        <span className={styles.statValue}>{formatTime(studyTime)}</span>
                        <span className={styles.statLabel}>Studied</span>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <div className={`${styles.statIcon} ${styles.tasks}`}>
                        <Target size={20} />
                    </div>
                    <div className={styles.statInfo}>
                        <span className={styles.statValue}>{tasksCompleted}</span>
                        <span className={styles.statLabel}>Tasks Done</span>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <div className={`${styles.statIcon} ${styles.streak}`}>
                        <Flame size={20} />
                    </div>
                    <div className={styles.statInfo}>
                        <span className={styles.statValue}>{streak}</span>
                        <span className={styles.statLabel}>Day Streak</span>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <div className={`${styles.statIcon} ${styles.achievements}`}>
                        <Trophy size={20} />
                    </div>
                    <div className={styles.statInfo}>
                        <span className={styles.statValue}>{unlockedAchievements.length}/{achievements.length}</span>
                        <span className={styles.statLabel}>Achievements</span>
                    </div>
                </div>
            </div>

            {/* Achievements */}
            <div className={styles.achievementsSection}>
                <h4 className={styles.sectionTitle}>
                    <Trophy size={16} /> Achievements
                </h4>
                <div className={styles.achievementsGrid}>
                    {achievements.map(ach => (
                        <div
                            key={ach.id}
                            className={`${styles.achievement} ${ach.condition ? styles.unlocked : styles.locked}`}
                            title={ach.desc}
                        >
                            <span className={styles.achievementIcon}>{ach.icon}</span>
                            <span className={styles.achievementName}>{ach.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default StatsPanel;
