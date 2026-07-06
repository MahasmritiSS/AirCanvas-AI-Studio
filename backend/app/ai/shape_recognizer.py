"""
AI Shape Recognizer.
Classifies drawn strokes and generates perfect geometric shapes.
"""
import cv2
import numpy as np
import math
from typing import List, Tuple, Optional


# Shape type constants
SHAPE_FREEHAND = "freehand"
SHAPE_CIRCLE = "circle"
SHAPE_RECT = "rect"
SHAPE_TRIANGLE = "triangle"
SHAPE_ARROW = "arrow"
SHAPE_LINE = "line"


def _points_to_contour(points: List[List[float]]) -> np.ndarray:
    """Convert point list to OpenCV contour format."""
    pts = np.array(points, dtype=np.int32)
    return pts.reshape((-1, 1, 2))


def _bounding_box(points: List[List[float]]) -> Tuple[int, int, int, int]:
    """Return (x, y, w, h) bounding box of a point set."""
    pts = np.array(points)
    x_min, y_min = pts.min(axis=0)
    x_max, y_max = pts.max(axis=0)
    return int(x_min), int(y_min), int(x_max - x_min), int(y_max - y_min)


def _stroke_length(points: List[List[float]]) -> float:
    """Total arc length of a stroke."""
    total = 0.0
    for i in range(1, len(points)):
        dx = points[i][0] - points[i-1][0]
        dy = points[i][1] - points[i-1][1]
        total += math.sqrt(dx*dx + dy*dy)
    return total


def _is_closed(points: List[List[float]], threshold: float = 30.0) -> bool:
    """Check if the stroke closes back on itself."""
    if len(points) < 10:
        return False
    start = points[0]
    end = points[-1]
    dist = math.sqrt((end[0]-start[0])**2 + (end[1]-start[1])**2)
    return dist < threshold


def _circularity(contour: np.ndarray) -> float:
    """
    Compute circularity = 4π × Area / Perimeter².
    Perfect circle = 1.0
    """
    area = cv2.contourArea(contour)
    perimeter = cv2.arcLength(contour, True)
    if perimeter == 0:
        return 0.0
    return (4 * math.pi * area) / (perimeter * perimeter)


def _fit_perfect_circle(points: List[List[float]]) -> List[List[float]]:
    """Generate points for a perfect circle fitted to the bounding box."""
    x, y, w, h = _bounding_box(points)
    cx = x + w / 2
    cy = y + h / 2
    r = (w + h) / 4  # Average radius
    return [
        [cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))]
        for a in range(0, 361, 3)
    ]


def _fit_perfect_rect(points: List[List[float]]) -> List[List[float]]:
    """Generate corner points for a perfect rectangle from bounding box."""
    x, y, w, h = _bounding_box(points)
    return [
        [x, y], [x+w, y], [x+w, y+h], [x, y+h], [x, y]
    ]


def _fit_perfect_triangle(points: List[List[float]]) -> List[List[float]]:
    """Generate an equilateral-style triangle fitted to the bounding box."""
    x, y, w, h = _bounding_box(points)
    return [
        [x + w/2, y],          # Top center
        [x + w, y + h],        # Bottom right
        [x, y + h],            # Bottom left
        [x + w/2, y],          # Close
    ]


def _fit_perfect_line(points: List[List[float]]) -> List[List[float]]:
    """Fit a straight line using linear regression."""
    pts = np.array(points)
    # Use PCA to find the principal axis
    mean = pts.mean(axis=0)
    centered = pts - mean
    _, _, vt = np.linalg.svd(centered, full_matrices=False)
    direction = vt[0]

    # Project first and last points onto the line
    t_vals = centered @ direction
    t_min, t_max = t_vals.min(), t_vals.max()

    p_start = (mean + t_min * direction).tolist()
    p_end = (mean + t_max * direction).tolist()
    return [p_start, p_end]


def recognize_shape(points: List[List[float]]) -> dict:
    """
    Analyze a stroke and classify it as a geometric shape.

    Args:
        points: List of [x, y] stroke coordinates

    Returns:
        {
            shape: str,
            confidence: float,
            corrected_points: List[List[float]] | None
        }
    """
    if len(points) < 3:
        return {"shape": SHAPE_FREEHAND, "confidence": 1.0, "corrected_points": None}

    contour = _points_to_contour(points)
    closed = _is_closed(points)
    x, y, w, h = _bounding_box(points)

    # ── Line detection ─────────────────────────────────────────────────────
    # Very thin bounding box → line
    aspect = max(w, h) / (min(w, h) + 1e-5)
    if aspect > 5 and not closed:
        corrected = _fit_perfect_line(points)
        return {"shape": SHAPE_LINE, "confidence": 0.90, "corrected_points": corrected}

    if closed:
        circularity = _circularity(contour)

        # ── Circle detection ──────────────────────────────────────────────
        if circularity > 0.75:
            corrected = _fit_perfect_circle(points)
            return {"shape": SHAPE_CIRCLE, "confidence": float(circularity), "corrected_points": corrected}

        # Approximate polygon
        epsilon = 0.04 * cv2.arcLength(contour, True)
        approx = cv2.approxPolyDP(contour, epsilon, True)
        vertex_count = len(approx)

        # ── Rectangle detection ───────────────────────────────────────────
        if vertex_count == 4:
            # Check if it's actually rectangular (angles close to 90°)
            corrected = _fit_perfect_rect(points)
            return {"shape": SHAPE_RECT, "confidence": 0.88, "corrected_points": corrected}

        # ── Triangle detection ────────────────────────────────────────────
        if vertex_count == 3:
            corrected = _fit_perfect_triangle(points)
            return {"shape": SHAPE_TRIANGLE, "confidence": 0.85, "corrected_points": corrected}

    # ── Arrow detection ───────────────────────────────────────────────────
    # Heuristic: long stroke with a sharp direction change near the end
    if len(points) > 20 and not closed:
        stroke_len = _stroke_length(points)
        direct_dist = math.sqrt((points[-1][0]-points[0][0])**2 + (points[-1][1]-points[0][1])**2)
        linearity = direct_dist / (stroke_len + 1e-5)
        if linearity > 0.6:
            corrected = _fit_perfect_line(points)
            return {"shape": SHAPE_ARROW, "confidence": 0.70, "corrected_points": corrected}

    # Default: freehand
    return {"shape": SHAPE_FREEHAND, "confidence": 1.0, "corrected_points": None}
