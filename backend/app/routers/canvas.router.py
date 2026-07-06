"""
Canvas Router — CRUD for whiteboard canvases.
"""
from fastapi import APIRouter, HTTPException, Depends, status
from bson import ObjectId
from datetime import datetime
from typing import List
from app.middleware.auth_middleware import get_current_user
from app.config.database import get_database

router = APIRouter()


@router.get("/", summary="List user's canvases")
async def list_canvases(current_user: dict = Depends(get_current_user)):
    """Return a list of all canvases owned by or shared with the current user."""
    db = get_database()
    user_id = current_user["user_id"]

    cursor = db.canvases.find(
        {"$or": [{"owner_id": user_id}, {"collaborators": user_id}]},
        {"stroke_ids": 0},  # Exclude heavy stroke list from summary
    ).sort("updated_at", -1)

    canvases = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        canvases.append(doc)

    return canvases


@router.post("/", status_code=status.HTTP_201_CREATED, summary="Create new canvas")
async def create_canvas(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    """Create a new blank canvas for the current user."""
    db = get_database()
    user_id = current_user["user_id"]
    now = datetime.utcnow()

    canvas_doc = {
        "owner_id": user_id,
        "title": body.get("title", "Untitled Canvas"),
        "thumbnail_url": None,
        "width": body.get("width", 1920),
        "height": body.get("height", 1080),
        "background": body.get("background", "dark"),
        "stroke_ids": [],
        "collaborators": [],
        "is_public": False,
        "created_at": now,
        "updated_at": now,
        "room_id": None,
    }

    result = await db.canvases.insert_one(canvas_doc)
    canvas_doc["id"] = str(result.inserted_id)
    canvas_doc.pop("_id", None)

    # Add to user's canvas list
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$push": {"canvas_ids": str(result.inserted_id)}},
    )

    return canvas_doc


@router.get("/{canvas_id}", summary="Get canvas with all strokes")
async def get_canvas(
    canvas_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Retrieve a full canvas document including all stroke data."""
    db = get_database()
    user_id = current_user["user_id"]

    canvas = await db.canvases.find_one({"_id": ObjectId(canvas_id)})
    if not canvas:
        raise HTTPException(status_code=404, detail="Canvas not found")

    # Check access
    if canvas["owner_id"] != user_id and user_id not in canvas.get("collaborators", []):
        if not canvas.get("is_public"):
            raise HTTPException(status_code=403, detail="Access denied")

    # Fetch all strokes for this canvas
    strokes = []
    async for stroke in db.strokes.find({"canvas_id": canvas_id}).sort("timestamp", 1):
        stroke["id"] = str(stroke.pop("_id"))
        strokes.append(stroke)

    canvas["id"] = str(canvas.pop("_id"))
    canvas["strokes"] = strokes
    return canvas


@router.put("/{canvas_id}", summary="Update canvas metadata")
async def update_canvas(
    canvas_id: str,
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    """Update canvas title, background, or public status."""
    db = get_database()
    user_id = current_user["user_id"]

    canvas = await db.canvases.find_one({"_id": ObjectId(canvas_id)})
    if not canvas:
        raise HTTPException(status_code=404, detail="Canvas not found")
    if canvas["owner_id"] != user_id:
        raise HTTPException(status_code=403, detail="Only the owner can update this canvas")

    allowed = {"title", "background", "is_public", "thumbnail_url"}
    update_data = {k: v for k, v in body.items() if k in allowed}
    update_data["updated_at"] = datetime.utcnow()

    await db.canvases.update_one(
        {"_id": ObjectId(canvas_id)}, {"$set": update_data}
    )
    return {"message": "Canvas updated"}


@router.delete("/{canvas_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete canvas")
async def delete_canvas(
    canvas_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Permanently delete a canvas and all its strokes."""
    db = get_database()
    user_id = current_user["user_id"]

    canvas = await db.canvases.find_one({"_id": ObjectId(canvas_id)})
    if not canvas:
        raise HTTPException(status_code=404, detail="Canvas not found")
    if canvas["owner_id"] != user_id:
        raise HTTPException(status_code=403, detail="Only the owner can delete this canvas")

    await db.strokes.delete_many({"canvas_id": canvas_id})
    await db.canvases.delete_one({"_id": ObjectId(canvas_id)})
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$pull": {"canvas_ids": canvas_id}},
    )
    return None


@router.post("/{canvas_id}/stroke", status_code=status.HTTP_201_CREATED, summary="Save a stroke")
async def save_stroke(
    canvas_id: str,
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    """Persist a completed stroke to the database."""
    db = get_database()
    now = datetime.utcnow()

    stroke_doc = {
        "canvas_id": canvas_id,
        "user_id": current_user["user_id"],
        "tool": body.get("tool", "pen"),
        "color": body.get("color", "#FFFFFF"),
        "size": body.get("size", 4),
        "points": body.get("points", []),
        "shape_type": body.get("shape_type", None),
        "ai_corrected": body.get("ai_corrected", False),
        "timestamp": now,
    }

    result = await db.strokes.insert_one(stroke_doc)
    stroke_id = str(result.inserted_id)

    await db.canvases.update_one(
        {"_id": ObjectId(canvas_id)},
        {
            "$push": {"stroke_ids": stroke_id},
            "$set": {"updated_at": now},
        },
    )

    return {"stroke_id": stroke_id}
