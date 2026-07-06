"""
Firebase Admin SDK initialization.
"""
import firebase_admin
from firebase_admin import credentials, auth, storage
from app.config.settings import settings
import os


_firebase_app = None


def initialize_firebase() -> None:
    """Initialize Firebase Admin SDK (idempotent)."""
    global _firebase_app

    if _firebase_app is not None:
        return  # Already initialized

    cred_path = settings.FIREBASE_CREDENTIALS_PATH

    if os.path.exists(cred_path):
        cred = credentials.Certificate(cred_path)
    else:
        # In CI/CD, credentials may be passed as env vars
        cred = credentials.ApplicationDefault()

    _firebase_app = firebase_admin.initialize_app(
        cred,
        {
            "storageBucket": settings.FIREBASE_STORAGE_BUCKET,
            "projectId": settings.FIREBASE_PROJECT_ID,
        },
    )
    print("✅ Firebase Admin SDK initialized")


def get_firebase_auth():
    """Return the Firebase auth module."""
    return auth


def get_firebase_bucket():
    """Return the Firebase Storage bucket."""
    return storage.bucket()


def verify_firebase_token(id_token: str) -> dict:
    """
    Verify a Firebase ID token and return the decoded token payload.

    Args:
        id_token: Firebase ID token from the client

    Returns:
        Decoded token dict with uid, email, display_name, etc.

    Raises:
        firebase_admin.exceptions.FirebaseError: If token is invalid
    """
    decoded_token = auth.verify_id_token(id_token)
    return decoded_token
