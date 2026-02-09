import React, { useState } from 'react';
import styles from './Calendar.module.css';
import { ChevronLeft, ChevronRight, Plus, Edit2, Trash2, Clock, X } from 'lucide-react';

const Calendar = ({ tasks, setTasks }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [taskTitle, setTaskTitle] = useState('');
    const [taskTime, setTaskTime] = useState('');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const getDaysInMonth = (year, month) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year, month) => {
        return new Date(year, month, 1).getDay();
    };

    const formatDateKey = (date) => {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    const getTasksForDate = (dateKey) => {
        return tasks.filter(task => task.date === dateKey);
    };

    const navigateMonth = (direction) => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(newDate.getMonth() + direction);
            return newDate;
        });
    };

    const handleDateClick = (day) => {
        const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        setSelectedDate(clickedDate);
        setEditingTask(null);
        setTaskTitle('');
        setTaskTime('');
        setIsModalOpen(true);
    };

    const handleEditTask = (task, e) => {
        e.stopPropagation();
        setEditingTask(task);
        setTaskTitle(task.title);
        setTaskTime(task.time || '');
        setSelectedDate(new Date(task.date));
        setIsModalOpen(true);
    };

    const handleDeleteTask = (taskId, e) => {
        e.stopPropagation();
        setTasks(prev => prev.filter(t => t.id !== taskId));
    };

    const handleSaveTask = () => {
        if (!taskTitle.trim()) return;

        const dateKey = formatDateKey(selectedDate);

        if (editingTask) {
            // Update existing task
            setTasks(prev => prev.map(t =>
                t.id === editingTask.id
                    ? { ...t, title: taskTitle, time: taskTime, date: dateKey, alarmTriggered: false }
                    : t
            ));
        } else {
            // Create new task
            const newTask = {
                id: Date.now(),
                title: taskTitle,
                time: taskTime,
                date: dateKey,
                completed: false,
                alarmTriggered: false
            };
            setTasks(prev => [...prev, newTask]);
        }

        setIsModalOpen(false);
        setTaskTitle('');
        setTaskTime('');
        setEditingTask(null);
    };

    const renderCalendarDays = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = getDaysInMonth(year, month);
        const firstDay = getFirstDayOfMonth(year, month);
        const days = [];

        // Empty cells for days before the first day of the month
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className={styles.emptyDay}></div>);
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateKey = formatDateKey(new Date(year, month, day));
            const dayTasks = getTasksForDate(dateKey);
            const isToday = formatDateKey(today) === dateKey;
            const isPast = new Date(year, month, day) < today;

            days.push(
                <div
                    key={day}
                    className={`${styles.day} ${isToday ? styles.today : ''} ${isPast ? styles.past : ''}`}
                    onClick={() => handleDateClick(day)}
                >
                    <span className={styles.dayNumber}>{day}</span>
                    {dayTasks.length > 0 && (
                        <div className={styles.taskIndicators}>
                            {dayTasks.slice(0, 3).map(task => (
                                <div
                                    key={task.id}
                                    className={`${styles.taskDot} ${task.completed ? styles.completed : ''}`}
                                    title={task.title}
                                    onClick={(e) => handleEditTask(task, e)}
                                >
                                    <span className={styles.taskPreview}>{task.title}</span>
                                </div>
                            ))}
                            {dayTasks.length > 3 && (
                                <span className={styles.moreIndicator}>+{dayTasks.length - 3}</span>
                            )}
                        </div>
                    )}
                </div>
            );
        }

        return days;
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className={styles.container}>
            {/* Calendar Header */}
            <div className={styles.header}>
                <button onClick={() => navigateMonth(-1)} className={styles.navBtn}>
                    <ChevronLeft size={20} />
                </button>
                <h3 className={styles.monthTitle}>
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h3>
                <button onClick={() => navigateMonth(1)} className={styles.navBtn}>
                    <ChevronRight size={20} />
                </button>
            </div>

            {/* Day Names */}
            <div className={styles.dayNames}>
                {dayNames.map(day => (
                    <div key={day} className={styles.dayName}>{day}</div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className={styles.calendarGrid}>
                {renderCalendarDays()}
            </div>

            {/* Task Modal */}
            {isModalOpen && (
                <div className={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h3>{editingTask ? 'Edit Task' : 'Add Task'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className={styles.closeBtn}>
                                <X size={20} />
                            </button>
                        </div>
                        <p className={styles.selectedDateLabel}>
                            {selectedDate?.toLocaleDateString(undefined, {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </p>
                        <div className={styles.modalBody}>
                            <input
                                type="text"
                                placeholder="Task title..."
                                value={taskTitle}
                                onChange={(e) => setTaskTitle(e.target.value)}
                                className={styles.modalInput}
                                autoFocus
                            />
                            <div className={styles.timeInputWrapper}>
                                <Clock size={16} />
                                <input
                                    type="time"
                                    value={taskTime}
                                    onChange={(e) => setTaskTime(e.target.value)}
                                    className={styles.modalTimeInput}
                                />
                                <span className={styles.timeLabel}>Set Alarm</span>
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            {editingTask && (
                                <button
                                    onClick={(e) => {
                                        handleDeleteTask(editingTask.id, e);
                                        setIsModalOpen(false);
                                    }}
                                    className={styles.deleteBtn}
                                >
                                    <Trash2 size={16} /> Delete
                                </button>
                            )}
                            <button onClick={handleSaveTask} className={styles.saveBtn}>
                                {editingTask ? 'Save Changes' : 'Add Task'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Calendar;
