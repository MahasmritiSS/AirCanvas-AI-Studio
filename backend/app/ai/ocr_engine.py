"""
OCR Engine using EasyOCR for handwriting text extraction.
"""
import io
import asyncio
import numpy as np
from typing import List, Optional
from PIL import Image

# Lazy-load EasyOCR to avoid startup delay
_reader = None


def _get_reader():
    """Initialize EasyOCR reader (lazy, cached)."""
    global _reader
    if _reader is None:
        import easyocr
        _reader = easyocr.Reader(["en"], gpu=False, verbose=False)
    return _reader


async def extract_text(image_bytes: bytes) -> dict:
    """
    Extract handwritten text from an image using EasyOCR.

    Args:
        image_bytes: PNG/JPEG image bytes

    Returns:
        {
            results: [{ text, confidence, bounding_box }],
            full_text: str
        }
    """
    # Run blocking EasyOCR in thread pool to avoid blocking the event loop
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(None, _run_ocr, image_bytes)
    return result


def _run_ocr(image_bytes: bytes) -> dict:
    """Synchronous OCR processing (run in executor)."""
    reader = _get_reader()

    # Convert bytes to numpy array
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img_array = np.array(image)

    # Run EasyOCR
    raw_results = reader.readtext(img_array)

    results = []
    full_text_parts = []

    for (bbox, text, confidence) in raw_results:
        if confidence > 0.3:  # Filter low confidence results
            results.append({
                "text": text,
                "confidence": round(confidence, 3),
                "bounding_box": {
                    "top_left": [int(bbox[0][0]), int(bbox[0][1])],
                    "top_right": [int(bbox[1][0]), int(bbox[1][1])],
                    "bottom_right": [int(bbox[2][0]), int(bbox[2][1])],
                    "bottom_left": [int(bbox[3][0]), int(bbox[3][1])],
                },
            })
            full_text_parts.append(text)

    return {
        "results": results,
        "full_text": " ".join(full_text_parts),
        "count": len(results),
    }
