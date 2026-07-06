"""
Authentication Router.
Handles Firebase token verification and JWT issuance.
"""
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel
from app.config.firebase_admin import verify_firebase_token
from app.middleware.auth_middleware import create_access_token, get_current_user
from app.config.database import get_database
from datetime import datetime

router = APIRouter()


class FirebaseTokenRequest(BaseModel):
    id_token: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


@router.post("/verify", response_model=AuthResponse, summary="Exchange Firebase token for JWT")
async def verify_token(body: FirebaseTokenRequest):
    """
    Exchange a Firebase ID token for an application JWT.
    Call this after successful Firebase login on the frontend.
    """
    try:
        decoded = verify_firebase_token(body.id_token)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid Firebase token: {str(e)}",
        )

    uid = decoded["uid"]
    email = decoded.get("email", "")
    display_name = decoded.get("name", email.split("@")[0])
    photo_url = decoded.get("picture", None)
    provider = "google" if "google" in decoded.get("firebase", {}).get("sign_in_provider", "") else "email"

    db = get_database()

    # Upsert user in MongoDB
    user_doc = {
        "firebase_uid": uid,
        "email": email,
        "display_name": display_name,
        "photo_url": photo_url,
        "provider": provider,
        "last_login": datetime.utcnow(),
    }

    result = await db.users.find_one_and_update(
        {"firebase_uid": uid},
        {
            "$set": user_doc,
            "$setOnInsert": {"created_at": datetime.utcnow(), "canvas_ids": []},
        },
        upsert=True,
        return_document=True,
    )

    user_id = str(result["_id"])

    access_token = create_access_token(
        {"sub": user_id, "email": email, "firebase_uid": uid}
    )

    return AuthResponse(
        access_token=access_token,
        user={
            "id": user_id,
            "email": email,
            "display_name": display_name,
            "photo_url": photo_url,
        },
    )


@router.get("/me", summary="Get current user profile")
async def get_me(current_user: dict = Depends(get_current_user)):
    """Return the current authenticated user's profile."""
    db = get_database()
    from bson import ObjectId

    user = await db.users.find_one({"_id": ObjectId(current_user["user_id"])})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user["id"] = str(user.pop("_id"))
    return user


@router.put("/me", summary="Update current user profile")
async def update_me(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    """Update display name or photo URL."""
    db = get_database()
    from bson import ObjectId

    allowed_fields = {"display_name", "photo_url"}
    update_data = {k: v for k, v in body.items() if k in allowed_fields}

    if not update_data:
        raise HTTPException(status_code=400, detail="No valid fields to update")

    await db.users.update_one(
        {"_id": ObjectId(current_user["user_id"])},
        {"$set": update_data},
    )
    return {"message": "Profile updated successfully"}
