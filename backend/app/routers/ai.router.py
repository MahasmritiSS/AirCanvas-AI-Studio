"""
AI Router — Shape recognition, stroke smoothing, and OCR endpoints.
"""
import base64
import io
import numpy as np
from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from typing import List, Optional
from app.middleware.auth_middleware import get_current_user
from app.middleware.rate_limiter import limiter
from app.ai.shape_recognizer import recognize_shape
from app.ai.stroke_smoother import smooth_stroke
from app.ai.ocr_engine import extract_text

router = APIRouter()


class StrokePayload(BaseModel):
    points: List[List[float]]  # [[x, y], ...]


class OCRPayload(BaseModel):
    image_base64: str  # PNG canvas region as base64 string


class ShapeResult(BaseModel):
    shape: str
    confidence: float
    corrected_points: Optional[List[List[float]]] = None


@router.post("/recognize-shape", response_model=ShapeResult, summary="Recognize and perfect a shape")
@limiter.limit("30/minute")
async def recognize_shape_endpoint(
    request: Request,
    body: StrokePayload,
    current_user: dict = Depends(get_current_user),
):
    """
    Accepts a list of stroke points and returns:
    - The detected shape type (circle, rect, triangle, arrow, freehand)
    - Confidence score
    - Corrected perfectly-drawn points (if a known shape is detected)
    """
    if len(body.points) < 3:
        raise HTTPException(status_code=400, detail="Need at least 3 points for recognition")

    result = recognize_shape(body.points)
    return result


@router.post("/smooth-stroke", summary="Smooth raw stroke points")
@limiter.limit("60/minute")
async def smooth_stroke_endpoint(
    request: Request,
    body: StrokePayload,
    current_user: dict = Depends(get_current_user),
):
    """
    Applies Catmull-Rom spline interpolation to raw gesture points.
    Returns a denser, smoother version of the stroke.
    """
    if len(body.points) < 2:
        raise HTTPException(status_code=400, detail="Need at least 2 points to smooth")

    smoothed = smooth_stroke(body.points)
    return {"smoothed_points": smoothed}


@router.post("/ocr", summary="Extract handwritten text from canvas region")
@limiter.limit("10/minute")
async def ocr_endpoint(
    request: Request,
    body: OCRPayload,
    current_user: dict = Depends(get_current_user),
):
    """
    Accepts a base64-encoded PNG image of a canvas region and
    returns extracted text using EasyOCR.
    """
    try:
        image_bytes = base64.b64decode(body.image_base64)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 image data")

    result = await extract_text(image_bytes)
    return result
