"""
MediaPipe Hand Detector wrapper.
Processes webcam frames and extracts 21-landmark hand data.
"""
import cv2
import mediapipe as mp
import numpy as np
from typing import Optional, List, Tuple
from dataclasses import dataclass


@dataclass
class HandLandmarks:
    """Processed hand landmark data for a single detected hand."""
    landmarks: List[Tuple[float, float, float]]  # (x, y, z) normalized 0–1
    handedness: str  # "Left" or "Right"
    # Key fingertip indices (MediaPipe convention)
    thumb_tip: Tuple[float, float]
    index_tip: Tuple[float, float]
    middle_tip: Tuple[float, float]
    ring_tip: Tuple[float, float]
    pinky_tip: Tuple[float, float]
    wrist: Tuple[float, float]


class HandDetector:
    """
    Wraps MediaPipe Hands for real-time hand landmark detection.

    Usage:
        detector = HandDetector(max_hands=1)
        landmarks = detector.detect(frame)
    """

    # MediaPipe landmark indices
    WRIST = 0
    THUMB_TIP = 4
    INDEX_TIP = 8
    INDEX_PIP = 6   # Index finger second joint
    MIDDLE_TIP = 12
    MIDDLE_PIP = 10
    RING_TIP = 16
    PINKY_TIP = 20

    def __init__(self, max_hands: int = 1, detection_confidence: float = 0.7, tracking_confidence: float = 0.7):
        self.mp_hands = mp.solutions.hands
        self.mp_drawing = mp.solutions.drawing_utils
        self.mp_drawing_styles = mp.solutions.drawing_styles

        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=max_hands,
            min_detection_confidence=detection_confidence,
            min_tracking_confidence=tracking_confidence,
        )

    def detect(self, frame: np.ndarray) -> Optional[HandLandmarks]:
        """
        Process a BGR OpenCV frame and return hand landmarks if detected.

        Args:
            frame: BGR numpy array from OpenCV

        Returns:
            HandLandmarks if a hand is detected, None otherwise
        """
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.hands.process(rgb_frame)

        if not results.multi_hand_landmarks:
            return None

        # Take the first detected hand
        hand_landmarks = results.multi_hand_landmarks[0]
        handedness = results.multi_handedness[0].classification[0].label

        h, w = frame.shape[:2]
        landmarks = [(lm.x, lm.y, lm.z) for lm in hand_landmarks.landmark]

        def get_tip(index: int) -> Tuple[float, float]:
            """Return (x, y) in pixel coordinates for a landmark index."""
            lm = landmarks[index]
            return (lm[0] * w, lm[1] * h)

        return HandLandmarks(
            landmarks=landmarks,
            handedness=handedness,
            thumb_tip=get_tip(self.THUMB_TIP),
            index_tip=get_tip(self.INDEX_TIP),
            middle_tip=get_tip(self.MIDDLE_TIP),
            ring_tip=get_tip(self.RING_TIP),
            pinky_tip=get_tip(self.PINKY_TIP),
            wrist=get_tip(self.WRIST),
        )

    def draw_landmarks(self, frame: np.ndarray, hand_data: HandLandmarks) -> np.ndarray:
        """Draw MediaPipe landmarks on the frame for visualization."""
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.hands.process(rgb)
        if results.multi_hand_landmarks:
            for hand_lm in results.multi_hand_landmarks:
                self.mp_drawing.draw_landmarks(
                    frame,
                    hand_lm,
                    self.mp_hands.HAND_CONNECTIONS,
                    self.mp_drawing_styles.get_default_hand_landmarks_style(),
                    self.mp_drawing_styles.get_default_hand_connections_style(),
                )
        return frame

    def release(self):
        """Release MediaPipe resources."""
        self.hands.close()
