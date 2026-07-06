"""
Pydantic models for Stroke documents.
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Tuple
from datetime import datetime
from bson import ObjectId
from app.models.user.model import PyObjectId


class StrokeModel(BaseModel):
    """MongoDB document model for a single drawing stroke."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    canvas_id: str = Field(..., description="ID of the parent canvas")
    user_id: str = Field(..., description="ID of the user who drew this stroke")
    tool: str = Field(default="pen", description="pen | eraser | shape")
    color: str = Field(default="#FFFFFF", description="Hex color code")
    size: int = Field(default=4, ge=1, le=100, description="Brush size in pixels")
    # List of [x, y] coordinate pairs
    points: List[List[float]] = Field(default_factory=list)
    shape_type: Optional[str] = Field(
        default=None,
        description="freehand | circle | rect | triangle | arrow | line | null",
    )
    ai_corrected: bool = Field(default=False)
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
