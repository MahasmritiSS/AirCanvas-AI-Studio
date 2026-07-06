"""
Motion Stabilizer using Exponential Moving Average (EMA) + Kalman Filter.
Reduces jitter from webcam hand tracking for smooth drawing.
"""
import numpy as np
from typing import Tuple, Optional


class EMAFilter:
    """
    Exponential Moving Average filter for smooth 2D point tracking.
    Lower alpha = more smoothing but more lag.
    Higher alpha = less smoothing but more responsive.
    """

    def __init__(self, alpha: float = 0.3):
        """
        Args:
            alpha: Smoothing factor 0–1. Recommended: 0.2–0.4 for drawing.
        """
        assert 0 < alpha <= 1, "Alpha must be in (0, 1]"
        self.alpha = alpha
        self._prev: Optional[Tuple[float, float]] = None

    def update(self, point: Tuple[float, float]) -> Tuple[float, float]:
        """
        Apply EMA smoothing to a new point.

        Args:
            point: Raw (x, y) coordinate

        Returns:
            Smoothed (x, y) coordinate
        """
        if self._prev is None:
            self._prev = point
            return point

        sx = self.alpha * point[0] + (1 - self.alpha) * self._prev[0]
        sy = self.alpha * point[1] + (1 - self.alpha) * self._prev[1]
        self._prev = (sx, sy)
        return (sx, sy)

    def reset(self):
        """Reset the filter state (call at stroke start)."""
        self._prev = None


class KalmanFilter2D:
    """
    Simple 2D Kalman filter for tracking hand position.
    Models position and velocity for predictive smoothing.
    """

    def __init__(self, process_noise: float = 1e-3, measurement_noise: float = 0.1):
        """
        Args:
            process_noise: Q - trust in model prediction (lower = smoother)
            measurement_noise: R - trust in measurements (lower = follows raw input)
        """
        # State: [x, y, vx, vy]
        self.state = np.zeros(4)
        self.P = np.eye(4) * 100  # Covariance matrix (high initial uncertainty)

        # State transition: position + velocity model
        self.F = np.array([
            [1, 0, 1, 0],
            [0, 1, 0, 1],
            [0, 0, 1, 0],
            [0, 0, 0, 1],
        ], dtype=float)

        # Measurement matrix: we observe x, y only
        self.H = np.array([
            [1, 0, 0, 0],
            [0, 1, 0, 0],
        ], dtype=float)

        self.Q = np.eye(4) * process_noise    # Process noise
        self.R = np.eye(2) * measurement_noise  # Measurement noise
        self._initialized = False

    def update(self, point: Tuple[float, float]) -> Tuple[float, float]:
        """
        Update the Kalman filter with a new measurement.

        Args:
            point: Raw (x, y) measurement

        Returns:
            Filtered (x, y) estimate
        """
        z = np.array([point[0], point[1]])

        if not self._initialized:
            self.state[:2] = z
            self._initialized = True
            return point

        # Predict
        self.state = self.F @ self.state
        self.P = self.F @ self.P @ self.F.T + self.Q

        # Update
        y = z - self.H @ self.state  # Innovation
        S = self.H @ self.P @ self.H.T + self.R  # Innovation covariance
        K = self.P @ self.H.T @ np.linalg.inv(S)  # Kalman gain
        self.state = self.state + K @ y
        self.P = (np.eye(4) - K @ self.H) @ self.P

        return (float(self.state[0]), float(self.state[1]))

    def reset(self):
        """Reset Kalman state."""
        self.state = np.zeros(4)
        self.P = np.eye(4) * 100
        self._initialized = False


class MotionStabilizer:
    """
    Combined EMA + Kalman stabilizer for drawing input.
    EMA does fast initial smoothing; Kalman provides predictive tracking.
    """

    def __init__(self, ema_alpha: float = 0.4, use_kalman: bool = True):
        self.ema = EMAFilter(alpha=ema_alpha)
        self.kalman = KalmanFilter2D() if use_kalman else None

    def stabilize(self, point: Tuple[float, float]) -> Tuple[float, float]:
        """
        Apply combined smoothing to a raw gesture point.

        Args:
            point: Raw (x, y) from gesture detector

        Returns:
            Smoothed (x, y) for canvas drawing
        """
        # Apply EMA first
        ema_point = self.ema.update(point)

        # Then Kalman
        if self.kalman:
            return self.kalman.update(ema_point)
        return ema_point

    def reset(self):
        """Reset all filters (call at each stroke start)."""
        self.ema.reset()
        if self.kalman:
            self.kalman.reset()
