"""
Pydantic models for Room documents.
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timedelta
from bson import ObjectId
from app.models.user.model import PyObjectId


class RoomParticipant(BaseModel):
    """Embedded participant document within a room."""

    user_id: str
    display_name: str
    photo_url: Optional[str] = None
    cursor_color: str = Field(default="#00FF88", description="Unique cursor color")
    is_active: bool = True
    joined_at: datetime = Field(default_factory=datetime.utcnow)


class RoomModel(BaseModel):
    """MongoDB document model for a collaboration room."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    room_code: str = Field(..., description="6-character alphanumeric room code")
    canvas_id: str = Field(..., description="ID of the shared canvas")
    host_id: str = Field(..., description="User ID of the room host")
    participants: List[RoomParticipant] = Field(default_factory=list)
    is_locked: bool = Field(default=False, description="Host can lock editing")
    max_participants: int = Field(default=20)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: datetime = Field(
        default_factory=lambda: datetime.utcnow() + timedelta(hours=24)
    )

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
