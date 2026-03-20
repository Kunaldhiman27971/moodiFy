import {
    FaceLandmarker,
    FilesetResolver
} from "@mediapipe/tasks-vision";


// This function detects facial expressions based on the blendshape scores from the FaceLandmarker model. It calculates average scores for smiles, frowns, blinks, and squints, and determines the current expression based on predefined thresholds.
export const detect = ({ landmarkerRef, videoRef, setExpression, streamRef, animationRef }) => {
    if (!landmarkerRef.current || !videoRef.current) return;

    const results = landmarkerRef.current.detectForVideo(
        videoRef.current,
        performance.now()
    );

    if (results.faceBlendshapes?.length > 0) {
        const blendshapes = results.faceBlendshapes[0].categories;

        const getScore = (name) =>
            blendshapes.find((b) => b.categoryName === name)?.score || 0;

        const smileLeft = getScore("mouthSmileLeft");
        const smileRight = getScore("mouthSmileRight");
        const jawOpen = getScore("jawOpen");
        const browUp = getScore("browInnerUp");
        const frownLeft = getScore("mouthFrownLeft");
        const frownRight = getScore("mouthFrownRight");
        const mouthPucker = getScore("mouthPucker");
        const mouthFunnel = getScore("mouthFunnel");
        const eyeBlinkLeft = getScore("eyeBlinkLeft");
        const eyeBlinkRight = getScore("eyeBlinkRight");
        const eyeSquintLeft = getScore("eyeSquintLeft");
        const eyeSquintRight = getScore("eyeSquintRight");

        const smileAvg = (smileLeft + smileRight) / 2;
        const frownAvg = (frownLeft + frownRight) / 2;
        const blinkAvg = (eyeBlinkLeft + eyeBlinkRight) / 2;
        const squintAvg = (eyeSquintLeft + eyeSquintRight) / 2;

        let currentExpression = "Neutral";

        if (smileLeft > 0.5 && smileRight > 0.5) {
            currentExpression = "Happy 🙂";
        } else if (jawOpen > 0.2 && browUp > 0.1) {
            currentExpression = "Surprised 😮";
        } else if (mouthPucker > 0.3 || mouthFunnel > 0.2) {
            currentExpression = "Love 😗";
        } else if (blinkAvg > 0.5 && jawOpen < 0.2 && smileAvg < 0.2) {
            currentExpression = "Sad  😢";
        }

        setExpression(currentExpression);
    } else {
        setExpression("No face detected");
    }

    animationRef.current = requestAnimationFrame(() =>
        detect({ landmarkerRef, videoRef, setExpression, streamRef, animationRef })
    );
};


// This function initializes the face expression detection process. It loads the necessary MediaPipe vision files, creates a FaceLandmarker instance, and starts the webcam stream. It also handles cleanup of resources when the component is unmounted.

export const startDetection = async ({
    streamRef,
    animationRef,
    landmarkerRef,
    setExpression,
    videoRef,
    isStarting,
    setIsStarting,
    isDetecting,
    setIsDetecting,
}) => {
    if (isStarting || isDetecting) return;

    setIsStarting(true);
    setExpression("Starting...");

    try {
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        landmarkerRef.current = await FaceLandmarker.createFromOptions(
            vision,
            {
                baseOptions: {
                    modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
                },
                outputFaceBlendshapes: true,
                runningMode: "VIDEO",
                numFaces: 1
            }
        );

        streamRef.current = await navigator.mediaDevices.getUserMedia({ video: true });
        videoRef.current.srcObject = streamRef.current;
        await videoRef.current.play();

        setIsDetecting(true);
        detect({ landmarkerRef, videoRef, setExpression, streamRef, animationRef });
    } catch (err) {
        console.error("FaceExpression start error:", err);
        setExpression("Unable to start detection");
        setIsDetecting(false);
    } finally {
        setIsStarting(false);
    }
};
