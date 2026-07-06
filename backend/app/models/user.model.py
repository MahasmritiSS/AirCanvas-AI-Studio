"""
Pydantic models (database document shapes) for Users.
"""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from bson import ObjectId


class PyObjectId(ObjectId):
    """Custom type to handle MongoDB ObjectId serialization."""

    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema):
        field_schema.update(type="string")


class UserModel(BaseModel):
    """MongoDB document model for a registered user."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    firebase_uid: str = Field(..., description="Firebase Authentication UID")
    email: EmailStr
    display_name: str
    photo_url: Optional[str] = None
    provider: str = Field(default="email", description="google | email")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: datetime = Field(default_factory=datetime.utcnow)
    canvas_ids: List[str] = Field(default_factory=list)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class UserPublic(BaseModel):
    """Public-facing user data (no sensitive fields)."""

    id: str
    display_name: str
    photo_url: Optional[str] = None
    email: EmailStr
