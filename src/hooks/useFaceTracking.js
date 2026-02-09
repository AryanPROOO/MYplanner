import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export const useFaceTracking = (videoRef, onDistanceChange) => {
    const [isInitializing, setIsInitializing] = useState(true);
    const [error, setError] = useState(null);
    const faceLandmarkerRef = useRef(null);
    const requestRef = useRef(null);
    const processingRef = useRef(false);
    const onDistanceChangeRef = useRef(onDistanceChange);

    useEffect(() => {
        onDistanceChangeRef.current = onDistanceChange;
    }, [onDistanceChange]);

    useEffect(() => {
        const initFaceLandmarker = async () => {
            try {
                const filesetResolver = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
                );

                faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(filesetResolver, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                        delegate: "GPU"
                    },
                    outputFaceBlendshapes: true,
                    runningMode: "VIDEO",
                    numFaces: 1
                });

                setIsInitializing(false);
            } catch (err) {
                console.error("Error initializing FaceLandmarker:", err);
                setError(err);
                setIsInitializing(false);
            }
        };

        initFaceLandmarker();

        return () => {
            if (faceLandmarkerRef.current) {
                faceLandmarkerRef.current.close();
            }
            if (requestRef.current) {
                cancelAnimationFrame(requestRef.current);
            }
        };
    }, []);

    const predictWebcam = () => {
        // Always schedule next frame first to ensure loop continues
        requestRef.current = requestAnimationFrame(predictWebcam);

        if (!faceLandmarkerRef.current || !videoRef.current || processingRef.current) return;

        // Check if video is ready
        if (videoRef.current.readyState < 2) return;

        processingRef.current = true;
        let startTimeMs = performance.now();

        try {
            const results = faceLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

            if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                const landmarks = results.faceLandmarks[0];
                // Index 454: Right cheek, Index 234: Left cheek
                const leftCheek = landmarks[234];
                const rightCheek = landmarks[454];

                if (leftCheek && rightCheek) {
                    const distance = Math.sqrt(
                        Math.pow(rightCheek.x - leftCheek.x, 2) +
                        Math.pow(rightCheek.y - leftCheek.y, 2) +
                        Math.pow(rightCheek.z - leftCheek.z, 2)
                    );
                    if (onDistanceChangeRef.current) {
                        onDistanceChangeRef.current(distance);
                    }
                }
            } else {
                // No face detected -> distance 0
                if (onDistanceChangeRef.current) {
                    onDistanceChangeRef.current(0);
                }
            }
        } catch (e) {
            console.error("Tracking error:", e);
        } finally {
            processingRef.current = false;
        }
    };

    const startTracking = async () => {
        if (!videoRef.current) return;

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: 1280,
                    height: 720
                }
            });
            videoRef.current.srcObject = stream;

            // event listener is safer than calling directly
            videoRef.current.addEventListener('loadeddata', () => {
                // Start the loop only once data is loaded
                if (!requestRef.current) {
                    predictWebcam();
                }
            });
        } catch (err) {
            console.error("Error accessing webcam:", err);
            setError(err);
        }
    };

    return { isInitializing, error, startTracking };
};
