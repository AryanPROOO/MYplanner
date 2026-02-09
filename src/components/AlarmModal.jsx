import React from 'react';
import ReactDOM from 'react-dom';
import styles from './AlarmModal.module.css';
import { BellRing, Play } from 'lucide-react';

const AlarmModal = ({ task, onDismiss, onStartTimer }) => {
    if (!task) return null;

    return ReactDOM.createPortal(
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.iconWrapper}>
                    <BellRing size={48} className={styles.icon} />
                </div>
                <h2>Alarm Ringing!</h2>
                <p className={styles.taskTitle}>{task.title}</p>
                <div className={styles.buttonGroup}>
                    <button onClick={onStartTimer} className={styles.startBtn}>
                        <Play size={20} /> Start Timer
                    </button>
                    <button onClick={onDismiss} className={styles.dismissBtn}>
                        Dismiss
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default AlarmModal;
