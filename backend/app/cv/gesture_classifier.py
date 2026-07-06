"""
Gesture Classifier.
Converts MediaPipe hand landmarks into high-level gesture states.
"""
import math
from typing import Tuple
from app.cv.hand_detector import HandLandmarks


class GestureState:
    DRAW = "draw"         # ✌️ Index finger extended
    ERASE = "erase"       # 👆 Index + Middle extended
    IDLE = "idle"         # ✋ Open palm (pause drawing)
    PAUSE = "pause"       # 👊 Fist (stop / confirm)
    PINCH = "pinch"       # 🤌 Thumb + Index close together (toolbar select)


def _distance(p1: Tuple[float, float], p2: Tuple[float, float]) -> float:
    """Euclidean distance between two 2D points."""
    return math.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2)


def _is_finger_extended(tip: Tuple[float, float], pip: Tuple[float, float], wrist: Tuple[float, float]) -> bool:
    """
    Determine if a finger is extended by checking if the tip is
    farther from the wrist than the PIP joint.
    """
    return _distance(tip, wrist) > _distance(pip, wrist)


class GestureClassifier:
    """
    Classifies the current hand gesture from MediaPipe landmarks.

    Gestures:
    - DRAW:   Only index finger extended → drawing mode
    - ERASE:  Index + Middle extended → eraser mode
    - IDLE:   3+ fingers extended → idle / palm open
    - PAUSE:  No fingers extended (fist) → pause drawing
    - PINCH:  Thumb and index tips close → toolbar selection
    """

    PINCH_THRESHOLD = 40  # pixels

    def classify(self, hand: HandLandmarks) -> str:
        """
        Classify a hand gesture from landmark positions.

        Args:
            hand: HandLandmarks from the detector

        Returns:
            One of GestureState constants
        """
        lm = hand.landmarks

        # Raw landmark positions (normalized 0-1, we use pixel equivalents from HandLandmarks)
        index_tip = hand.index_tip
        middle_tip = hand.middle_tip
        ring_tip = hand.ring_tip
        pinky_tip = hand.pinky_tip
        thumb_tip = hand.thumb_tip
        wrist = hand.wrist

        # PIP joints (second knuckle of each finger)
        # MediaPipe indices: index=6, middle=10, ring=14, pinky=18
        def pip_xy(idx: int) -> Tuple[float, float]:
            return (lm[idx][0], lm[idx][1])

        index_pip = pip_xy(6)
        middle_pip = pip_xy(10)
        ring_pip = pip_xy(14)
        pinky_pip = pip_xy(18)

        # Determine which fingers are extended
        index_ext = _is_finger_extended(index_tip, index_pip, wrist)
        middle_ext = _is_finger_extended(middle_tip, middle_pip, wrist)
        ring_ext = _is_finger_extended(ring_tip, ring_pip, wrist)
        pinky_ext = _is_finger_extended(pinky_tip, pinky_pip, wrist)

        extended_count = sum([index_ext, middle_ext, ring_ext, pinky_ext])

        # Check pinch first (thumb–index proximity)
        pinch_dist = _distance(thumb_tip, index_tip)
        if pinch_dist < self.PINCH_THRESHOLD:
            return GestureState.PINCH

        # Classify based on extended fingers
        if extended_count == 0:
            return GestureState.PAUSE  # Fist
        elif extended_count == 1 and index_ext:
            return GestureState.DRAW   # ☝️ Only index up
        elif extended_count == 2 and index_ext and middle_ext:
            return GestureState.ERASE  # ✌️ Index + Middle
        elif extended_count >= 3:
            return GestureState.IDLE   # Open palm
        else:
            return GestureState.IDLE   # Default to idle

    def get_draw_point(self, hand: HandLandmarks) -> Tuple[float, float]:
        """Return the drawing point (index fingertip coordinates)."""
        return hand.index_tip
