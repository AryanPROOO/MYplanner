import React, { useState, useEffect } from 'react';
import styles from './Planner.module.css';
import { Plus, Trash2, CheckCircle, Circle, Clock } from 'lucide-react';

const Planner = ({ tasks, setTasks }) => {
    const [newTask, setNewTask] = useState('');
    const [newTime, setNewTime] = useState('');

    // Get today's date in YYYY-MM-DD format
    const getTodayKey = () => {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    };

    // Filter tasks for today only
    const todayKey = getTodayKey();
    const todayTasks = tasks.filter(task => {
        // Show tasks that are either for today OR have no date (legacy tasks)
        return task.date === todayKey || !task.date;
    });

    const addTask = (e) => {
        e.preventDefault();
        if (!newTask.trim()) return;

        setTasks([...tasks, {
            id: Date.now(),
            title: newTask,
            time: newTime,
            date: todayKey, // Add today's date
            completed: false,
            alarmTriggered: false
        }]);
        setNewTask('');
        setNewTime('');
    };

    const toggleTask = (id) => {
        setTasks(tasks.map(t =>
            t.id === id ? { ...t, completed: !t.completed } : t
        ));
    };

    const deleteTask = (id) => {
        setTasks(tasks.filter(t => t.id !== id));
    };

    return (
        <div className={styles.container}>
            <form onSubmit={addTask} className={styles.form}>
                <div className={styles.inputGroup}>
                    <input
                        type="text"
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        placeholder="What's the task?"
                        className={styles.input}
                    />
                    <input
                        type="time"
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className={styles.timeInput}
                        aria-label="Set Alarm Time"
                        title="Set Alarm Time"
                    />
                </div>
                <button type="submit" className={styles.addButton}>
                    <Plus size={20} />
                </button>
            </form>

            <div className={styles.taskList}>
                {todayTasks.length === 0 && (
                    <p className={styles.empty}>No tasks for today. Add one above!</p>
                )}
                {todayTasks.map(task => (
                    <div key={task.id} className={`${styles.task} ${task.completed ? styles.completed : ''}`}>
                        <button onClick={() => toggleTask(task.id)} className={styles.checkBtn}>
                            {task.completed ? <CheckCircle size={20} /> : <Circle size={20} />}
                        </button>
                        <div className={styles.taskContent}>
                            <span className={styles.taskTitle}>{task.title}</span>
                            {task.time && (
                                <span className={styles.taskTime}>
                                    <Clock size={12} /> {task.time}
                                </span>
                            )}
                        </div>
                        <button onClick={() => deleteTask(task.id)} className={styles.deleteBtn}>
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Planner;
