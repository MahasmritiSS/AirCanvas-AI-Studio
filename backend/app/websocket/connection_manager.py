"""
WebSocket Connection Manager.
Handles Socket.IO server setup and room-based connection management.
"""
import socketio
from typing import Dict, Set

# Create async Socket.IO server
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins="*",  # Tightened in production via settings
    logger=False,
    engineio_logger=False,
)

# Track active connections: room_code → set of socket IDs
room_connections: Dict[str, Set[str]] = {}

# Track user sessions: socket_id → {user_id, room_code, display_name}
user_sessions: Dict[str, dict] = {}


@sio.event
async def connect(sid: str, environ: dict, auth: dict = None):
    """Called when a client connects."""
    print(f"🔌 Client connected: {sid}")


@sio.event
async def disconnect(sid: str):
    """Called when a client disconnects — clean up rooms."""
    session = user_sessions.pop(sid, None)

    if session:
        room_code = session.get("room_code")
        user_id = session.get("user_id")

        if room_code and room_code in room_connections:
            room_connections[room_code].discard(sid)
            if not room_connections[room_code]:
                del room_connections[room_code]

        # Notify other room participants
        if room_code:
            await sio.emit(
                "user_left",
                {"user_id": user_id},
                room=room_code,
                skip_sid=sid,
            )

    print(f"❌ Client disconnected: {sid}")


@sio.event
async def join_room(sid: str, data: dict):
    """
    Client joins a collaboration room.
    data: { room_code, user_id, display_name, photo_url }
    """
    room_code = data.get("room_code")
    user_id = data.get("user_id")
    display_name = data.get("display_name", "Anonymous")
    photo_url = data.get("photo_url", None)

    if not room_code or not user_id:
        await sio.emit("error", {"message": "room_code and user_id are required"}, to=sid)
        return

    # Join the Socket.IO room
    await sio.enter_room(sid, room_code)

    # Track session
    user_sessions[sid] = {
        "user_id": user_id,
        "room_code": room_code,
        "display_name": display_name,
    }

    if room_code not in room_connections:
        room_connections[room_code] = set()
    room_connections[room_code].add(sid)

    # Notify room that a new user joined
    await sio.emit(
        "user_joined",
        {
            "user_id": user_id,
            "display_name": display_name,
            "photo_url": photo_url,
            "sid": sid,
        },
        room=room_code,
        skip_sid=sid,
    )

    print(f"👥 {display_name} joined room {room_code}")


@sio.event
async def leave_room(sid: str, data: dict):
    """Client explicitly leaves a room."""
    room_code = data.get("room_code")
    if room_code:
        await sio.leave_room(sid, room_code)
        if room_code in room_connections:
            room_connections[room_code].discard(sid)

        session = user_sessions.get(sid, {})
        await sio.emit(
            "user_left",
            {"user_id": session.get("user_id")},
            room=room_code,
        )


@sio.event
async def stroke_start(sid: str, data: dict):
    """
    Broadcast stroke start to all room members.
    data: { room_code, canvas_id, stroke_id, color, size, tool }
    """
    room_code = data.get("room_code")
    if room_code:
        await sio.emit("remote_stroke_start", data, room=room_code, skip_sid=sid)


@sio.event
async def stroke_update(sid: str, data: dict):
    """
    Broadcast incremental stroke points.
    data: { room_code, stroke_id, points: [[x,y], ...] }
    """
    room_code = data.get("room_code")
    if room_code:
        await sio.emit("remote_stroke_update", data, room=room_code, skip_sid=sid)


@sio.event
async def stroke_end(sid: str, data: dict):
    """
    Broadcast completed stroke.
    data: { room_code, stroke_id, final_points }
    """
    room_code = data.get("room_code")
    if room_code:
        await sio.emit("remote_stroke_end", data, room=room_code, skip_sid=sid)


@sio.event
async def cursor_move(sid: str, data: dict):
    """
    Broadcast cursor position to room.
    data: { room_code, user_id, x, y }
    """
    room_code = data.get("room_code")
    if room_code:
        await sio.emit("remote_cursor", data, room=room_code, skip_sid=sid)


@sio.event
async def undo_stroke(sid: str, data: dict):
    """
    Broadcast undo event.
    data: { room_code, canvas_id, stroke_id }
    """
    room_code = data.get("room_code")
    if room_code:
        await sio.emit("remote_undo", data, room=room_code, skip_sid=sid)


@sio.event
async def clear_canvas(sid: str, data: dict):
    """
    Broadcast canvas clear to all room members.
    data: { room_code, canvas_id }
    """
    room_code = data.get("room_code")
    if room_code:
        await sio.emit("canvas_cleared", {"canvas_id": data.get("canvas_id")}, room=room_code)


@sio.event
async def lock_canvas(sid: str, data: dict):
    """
    Host locks/unlocks the canvas.
    data: { room_code, is_locked }
    """
    room_code = data.get("room_code")
    if room_code:
        await sio.emit(
            "canvas_locked",
            {"is_locked": data.get("is_locked", False)},
            room=room_code,
        )
