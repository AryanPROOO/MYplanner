import React, { useRef, useEffect, useState } from 'react';
import styles from './FaceTracker.module.css';
import { useFaceTracking } from '../hooks/useFaceTracking';
import { Camera, CameraOff } from 'lucide-react';
import AlertOverlay from './AlertOverlay';

const DISTANCE_THRESHOLD_TRIGGER = 0.5; // Must get this close to trigger (Higher = Closer)
const DISTANCE_THRESHOLD_RELEASE = 0.4; // Must release to this distance to stop (Lower = Further)

const FaceTracker = ({ onAlertTriggered, onStudyTimeUpdate }) => {
    const videoRef = useRef(null);
    const [distance, setDistance] = useState(0);
    const [isTooClose, setIsTooClose] = useState(false);
    const [lastAlertTime, setLastAlertTime] = useState(0);
    const [studySessionStart, setStudySessionStart] = useState(null);

    const handleDistanceChange = (newDistance) => {
        setDistance(newDistance);

        // Hysteresis Logic
        if (isTooClose) {
            // Currently Alerting: Only turn off if we are SAFELY far away
            if (newDistance < DISTANCE_THRESHOLD_RELEASE) {
                setIsTooClose(false);
            }
        } else {
            // Currently Safe: Only turn on if we are DEFINITELY too close
            if (newDistance > DISTANCE_THRESHOLD_TRIGGER) {
                setIsTooClose(true);
                onAlertTriggered();
                setLastAlertTime(Date.now());
            }
        }

        // Study timer logic: if face is detected (distance > 0), we assume user is studying
        if (newDistance > 0 && !studySessionStart) {
            setStudySessionStart(Date.now());
        }
    };

    const { isInitializing, error, startTracking } = useFaceTracking(videoRef, handleDistanceChange);

    // Update study time every minute if session is active
    useEffect(() => {
        const interval = setInterval(() => {
            if (studySessionStart && !isTooClose && distance > 0) {
                onStudyTimeUpdate(1); // Add 1 minute
            }
        }, 60000); // Every minute

        return () => clearInterval(interval);
    }, [studySessionStart, isTooClose, distance, onStudyTimeUpdate]);

    return (
        <div className={styles.container}>
            <div className={styles.videoWrapper}>
                <video
                    ref={videoRef}
                    className={styles.video}
                    autoPlay
                    playsInline
                    muted
                />
                {isInitializing && (
                    <div className={styles.overlay}>
                        <p>Loading AI Model...</p>
                    </div>
                )}
                {!isInitializing && !videoRef.current?.srcObject && (
                    <div className={styles.overlay}>
                        <CameraOff size={48} className={styles.icon} />
                        <button onClick={startTracking} className={styles.button}>
                            Enable Camera
                        </button>
                    </div>
                )}
                {/* Debug/Test Button */}
                <button
                    onClick={() => setIsTooClose(!isTooClose)}
                    style={{ position: 'absolute', bottom: 10, right: 10, zIndex: 20, opacity: 0.5, fontSize: '0.7rem' }}
                >
                    Test Alert
                </button>
            </div>

            <div className={styles.stats}>
                <span>Distance: {distance.toFixed(3)}</span>
                <span className={`${styles.statusIndicator} ${isTooClose ? styles.danger : styles.safe}`}>
                    {isTooClose ? 'TOO CLOSE' : 'SAFE'}
                </span>
            </div>

            <AlertOverlay visible={isTooClose} />
        </div>
    );
};

export default FaceTracker;
