"""
Pydantic models for Canvas documents.
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.models.user.model import PyObjectId


class CanvasModel(BaseModel):
    """MongoDB document model for a whiteboard canvas."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    owner_id: str = Field(..., description="User ID of the canvas owner")
    title: str = Field(default="Untitled Canvas")
    thumbnail_url: Optional[str] = None  # Firebase Storage URL
    width: int = Field(default=1920)
    height: int = Field(default=1080)
    background: str = Field(default="white", description="white | dark")
    stroke_ids: List[str] = Field(default_factory=list)
    collaborators: List[str] = Field(default_factory=list)  # User IDs
    is_public: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    room_id: Optional[str] = None  # Room code if in a room

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class CanvasSummary(BaseModel):
    """Lightweight canvas summary for dashboard listings."""

    id: str
    title: str
    thumbnail_url: Optional[str] = None
    background: str
    updated_at: datetime
    is_public: bool
