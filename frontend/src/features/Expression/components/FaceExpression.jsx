import { useEffect, useRef, useState } from "react";
import { startDetection } from "../utils/utils";

export default function FaceExpression() {
  const videoRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationRef = useRef(null);
  const streamRef = useRef(null);

  const [expression, setExpression] = useState("Click Detect to start");
  const [isStarting, setIsStarting] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

 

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
      <button onClick={() =>startDetection({streamRef,animationRef,landmarkerRef,setExpression,videoRef,isStarting,setIsStarting,isDetecting,setIsDetecting,})}>Detect Expression
      </button>
    </div>
  );
}
