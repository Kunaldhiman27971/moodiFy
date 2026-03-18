import { useEffect, useRef, useState } from "react";
import {
  FaceLandmarker,
  FilesetResolver
} from "@mediapipe/tasks-vision";

export default function FaceExpression() {
  const videoRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationRef = useRef(null);
  const streamRef = useRef(null);

  const [expression, setExpression] = useState("Click Detect Expression to start");
  const [isStarting, setIsStarting] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

  const detect = () => {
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

    animationRef.current = requestAnimationFrame(detect);
  };

  const startDetection = async () => {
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
      detect();
    } catch (err) {
      console.error("FaceExpression start error:", err);
      setExpression("Unable to start detection");
      setIsDetecting(false);
    } finally {
      setIsStarting(false);
    }
  };

  useEffect(() => {

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <video
        ref={videoRef}
        style={{ width: "500px", borderRadius: "12px" }}
        playsInline
        muted
      />
      <h2>{expression}</h2>
      <button onClick={startDetection}> Detect  
      </button>
    </div>
  );
}