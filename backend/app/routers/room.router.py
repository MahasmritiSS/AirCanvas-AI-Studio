"""
Room Router — Collaboration room management.
"""
import random
import string
from fastapi import APIRouter, HTTPException, Depends, status
from bson import ObjectId
from datetime import datetime, timedelta
from app.middleware.auth_middleware import get_current_user
from app.config.database import get_database
from app.config.settings import settings

router = APIRouter()


def _generate_room_code(length: int = 6) -> str:
    """Generate a random alphanumeric room code."""
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=length))


# Predefined cursor colors for participants
CURSOR_COLORS = [
    "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4",
    "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F",
    "#82E0AA", "#AED6F1", "#F1948A", "#C39BD3",
]


@router.post("/create", status_code=status.HTTP_201_CREATED, summary="Create a collaboration room")
async def create_room(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    """
    Create a new collaboration room linked to a canvas.
    Returns a 6-character room code.
    """
    db = get_database()
    canvas_id = body.get("canvas_id")
    if not canvas_id:
        raise HTTPException(status_code=400, detail="canvas_id is required")

    # Verify the user owns this canvas
    canvas = await db.canvases.find_one({"_id": ObjectId(canvas_id)})
    if not canvas:
        raise HTTPException(status_code=404, detail="Canvas not found")
    if canvas["owner_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Only the canvas owner can create a room")

    # Generate unique room code
    room_code = _generate_room_code()
    while await db.rooms.find_one({"room_code": room_code}):
        room_code = _generate_room_code()

    now = datetime.utcnow()
    user_id = current_user["user_id"]

    # Get user profile for participant data
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    host_participant = {
        "user_id": user_id,
        "display_name": user.get("display_name", "Host"),
        "photo_url": user.get("photo_url"),
        "cursor_color": CURSOR_COLORS[0],
        "is_active": True,
        "joined_at": now,
    }

    room_doc = {
        "room_code": room_code,
        "canvas_id": canvas_id,
        "host_id": user_id,
        "participants": [host_participant],
        "is_locked": False,
        "max_participants": settings.MAX_ROOM_PARTICIPANTS,
        "created_at": now,
        "expires_at": now + timedelta(hours=settings.ROOM_EXPIRY_HOURS),
    }

    await db.rooms.insert_one(room_doc)

    # Link room to canvas
    await db.canvases.update_one(
        {"_id": ObjectId(canvas_id)},
        {"$set": {"room_id": room_code}},
    )

    return {"room_code": room_code, "canvas_id": canvas_id, "expires_at": room_doc["expires_at"]}


@router.post("/join", summary="Join a room by code")
async def join_room(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    """Join an existing collaboration room using the room code."""
    db = get_database()
    room_code = body.get("room_code", "").upper()
    if not room_code:
        raise HTTPException(status_code=400, detail="room_code is required")

    room = await db.rooms.find_one({"room_code": room_code})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    if room.get("is_locked") and room["host_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Room is locked by the host")

    participants = room.get("participants", [])
    if len(participants) >= room.get("max_participants", 20):
        raise HTTPException(status_code=409, detail="Room is full")

    user_id = current_user["user_id"]

    # Don't add if already in room
    existing = [p for p in participants if p["user_id"] == user_id]
    if not existing:
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        color_index = len(participants) % len(CURSOR_COLORS)
        new_participant = {
            "user_id": user_id,
            "display_name": user.get("display_name", "User"),
            "photo_url": user.get("photo_url"),
            "cursor_color": CURSOR_COLORS[color_index],
            "is_active": True,
            "joined_at": datetime.utcnow(),
        }
        await db.rooms.update_one(
            {"room_code": room_code},
            {"$push": {"participants": new_participant}},
        )
        participants.append(new_participant)

    return {
        "room_code": room_code,
        "canvas_id": room["canvas_id"],
        "host_id": room["host_id"],
        "is_locked": room["is_locked"],
        "participants": participants,
    }


@router.get("/{room_code}", summary="Get room info")
async def get_room(
    room_code: str,
    current_user: dict = Depends(get_current_user),
):
    """Get current state of a room."""
    db = get_database()
    room = await db.rooms.find_one({"room_code": room_code.upper()})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    room["id"] = str(room.pop("_id"))
    return room


@router.put("/{room_code}/lock", summary="Toggle canvas lock (host only)")
async def toggle_lock(
    room_code: str,
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    """Allow the host to lock/unlock canvas editing for other participants."""
    db = get_database()
    room = await db.rooms.find_one({"room_code": room_code.upper()})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    if room["host_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Only the host can lock/unlock the canvas")

    is_locked = body.get("is_locked", False)
    await db.rooms.update_one(
        {"room_code": room_code.upper()},
        {"$set": {"is_locked": is_locked}},
    )
    return {"room_code": room_code, "is_locked": is_locked}


@router.delete("/{room_code}", status_code=status.HTTP_204_NO_CONTENT, summary="Close room (host only)")
async def close_room(
    room_code: str,
    current_user: dict = Depends(get_current_user),
):
    """Host closes the collaboration room."""
    db = get_database()
    room = await db.rooms.find_one({"room_code": room_code.upper()})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    if room["host_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Only the host can close the room")

    await db.rooms.delete_one({"room_code": room_code.upper()})
    await db.canvases.update_one(
        {"_id": ObjectId(room["canvas_id"])},
        {"$set": {"room_id": None}},
    )
    return None
