"""
Stroke Smoother using Catmull-Rom Spline interpolation.
Converts raw gesture points into smooth, professional-looking strokes.
"""
import numpy as np
from typing import List, Tuple


def _catmull_rom_point(
    p0: np.ndarray,
    p1: np.ndarray,
    p2: np.ndarray,
    p3: np.ndarray,
    t: float,
    alpha: float = 0.5,
) -> np.ndarray:
    """
    Compute a single point on a Catmull-Rom spline segment.

    Args:
        p0, p1, p2, p3: Control points (p1–p2 is the active segment)
        t: Parameter 0–1 along the segment
        alpha: 0.5 for centripetal (recommended), 0 for uniform, 1 for chordal

    Returns:
        Interpolated point as numpy array
    """
    def tj(ti, pi, pj):
        xi, yi = pi
        xj, yj = pj
        return ((xj - xi)**2 + (yj - yi)**2) ** (alpha / 2) + ti

    t0 = 0.0
    t1 = tj(t0, p0, p1)
    t2 = tj(t1, p1, p2)
    t3 = tj(t2, p2, p3)

    # Remap t to [t1, t2]
    t_mapped = t1 + t * (t2 - t1)

    # Barry and Goldman's pyramidal formulation
    A1 = (t1 - t_mapped) / (t1 - t0) * p0 + (t_mapped - t0) / (t1 - t0) * p1
    A2 = (t2 - t_mapped) / (t2 - t1) * p1 + (t_mapped - t1) / (t2 - t1) * p2
    A3 = (t3 - t_mapped) / (t3 - t2) * p2 + (t_mapped - t2) / (t3 - t2) * p3

    B1 = (t2 - t_mapped) / (t2 - t0) * A1 + (t_mapped - t0) / (t2 - t0) * A2
    B2 = (t3 - t_mapped) / (t3 - t1) * A2 + (t_mapped - t1) / (t3 - t1) * A3

    return (t2 - t_mapped) / (t2 - t1) * B1 + (t_mapped - t1) / (t2 - t1) * B2


def smooth_stroke(
    points: List[List[float]],
    samples_per_segment: int = 10,
) -> List[List[float]]:
    """
    Apply Catmull-Rom spline smoothing to a raw stroke.

    Args:
        points: List of raw [x, y] points from gesture input
        samples_per_segment: Number of interpolated points per segment (higher = smoother)

    Returns:
        Dense list of smoothed [x, y] points
    """
    if len(points) < 2:
        return points
    if len(points) == 2:
        # Linear interpolation for very short strokes
        p0, p1 = np.array(points[0]), np.array(points[1])
        return [
            (p0 + t * (p1 - p0)).tolist()
            for t in np.linspace(0, 1, samples_per_segment)
        ]

    pts = [np.array(p, dtype=float) for p in points]

    # Pad endpoints (duplicate first and last) for natural boundary conditions
    padded = [pts[0]] + pts + [pts[-1]]

    smoothed = []
    for i in range(1, len(padded) - 2):
        p0, p1, p2, p3 = padded[i-1], padded[i], padded[i+1], padded[i+2]
        for j in range(samples_per_segment):
            t = j / samples_per_segment
            pt = _catmull_rom_point(p0, p1, p2, p3, t)
            smoothed.append(pt.tolist())

    # Add final point
    smoothed.append(pts[-1].tolist())
    return smoothed
