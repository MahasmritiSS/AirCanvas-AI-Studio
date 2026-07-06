"""
MongoDB connection management using Motor async driver.
"""
import motor.motor_asyncio
from app.config.settings import settings

# Global references to client and database
_client: motor.motor_asyncio.AsyncIOMotorClient = None
_db: motor.motor_asyncio.AsyncIOMotorDatabase = None


async def connect_to_mongo() -> None:
    """Initialize MongoDB connection on app startup."""
    global _client, _db
    _client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGODB_URL)
    _db = _client[settings.MONGODB_DB_NAME]

    # Create indexes
    await _create_indexes()
    print(f"✅ Connected to MongoDB: {settings.MONGODB_DB_NAME}")


async def close_mongo_connection() -> None:
    """Close MongoDB connection on app shutdown."""
    global _client
    if _client:
        _client.close()
        print("🔌 MongoDB connection closed")


def get_database() -> motor.motor_asyncio.AsyncIOMotorDatabase:
    """Return the active database instance."""
    if _db is None:
        raise RuntimeError("Database not initialized. Call connect_to_mongo() first.")
    return _db


async def _create_indexes() -> None:
    """Create all required database indexes for performance."""
    db = _db

    # users collection
    await db.users.create_index("firebase_uid", unique=True)
    await db.users.create_index("email", unique=True)

    # canvases collection
    await db.canvases.create_index([("owner_id", 1), ("updated_at", -1)])
    await db.canvases.create_index("collaborators")

    # rooms collection
    await db.rooms.create_index("room_code", unique=True)
    await db.rooms.create_index("canvas_id")
    await db.rooms.create_index("expires_at", expireAfterSeconds=0)  # TTL index

    # strokes collection
    await db.strokes.create_index("canvas_id")
    await db.strokes.create_index([("canvas_id", 1), ("timestamp", 1)])

    print("✅ Database indexes created")
