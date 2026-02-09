import React from 'react';
import ReactDOM from 'react-dom';
import styles from './AlertOverlay.module.css';
import { AlertTriangle } from 'lucide-react';

const AlertOverlay = ({ visible }) => {
    if (!visible) return null;

    return ReactDOM.createPortal(
        <div className={styles.overlay}>
            <div className={styles.content}>
                <AlertTriangle size={64} className={styles.icon} />
                <h1>Too Close!</h1>
                <p>Please maintain a safe distance from the screen.</p>
                <p style={{ marginTop: '1rem', fontSize: '1rem', opacity: 0.8 }}>
                    Move back to dismiss.
                </p>
            </div>
        </div>,
        document.body
    );
};

export default AlertOverlay;
