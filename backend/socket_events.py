from flask import request
from flask_socketio import join_room, leave_room, emit

rooms = {}


def register_socket_events(socketio):

    # ==========================
    # Join Meeting
    # ==========================
    @socketio.on("join_room")
    def handle_join(data):

        room = data["room"]
        username = data["username"]
        sid = request.sid

        join_room(room)

        if room not in rooms:
            rooms[room] = []

        rooms[room].append({
            "id": sid,
            "username": username
        })

        # Send all users to newly joined user
        emit(
            "all_users",
            rooms[room],
            to=sid
        )

        # Notify existing users
        emit(
            "user_joined",
            {
                "id": sid,
                "username": username
            },
            room=room,
            include_self=False
        )

        # Update participant list for everyone
        emit(
            "participants",
            rooms[room],
            room=room
        )

    # ==========================
    # Leave Meeting
    # ==========================
    @socketio.on("leave_room")
    def handle_leave(data):

        room = data["room"]
        sid = request.sid

        leave_room(room)

        if room in rooms:

            rooms[room] = [
                user for user in rooms[room]
                if user["id"] != sid
            ]

            if len(rooms[room]) == 0:
                del rooms[room]

        emit(
            "user_left",
            {
                "id": sid
            },
            room=room
        )

        if room in rooms:
            emit(
                "participants",
                rooms[room],
                room=room
            )

    # ==========================
    # WebRTC Offer
    # ==========================
    @socketio.on("offer")
    def handle_offer(data):

        emit(
            "offer",
            {
                "offer": data["offer"],
                "from": request.sid
            },
            room=data["target"]
        )

    # ==========================
    # WebRTC Answer
    # ==========================
    @socketio.on("answer")
    def handle_answer(data):

        emit(
            "answer",
            {
                "answer": data["answer"],
                "from": request.sid
            },
            room=data["target"]
        )

    # ==========================
    # ICE Candidate
    # ==========================
    @socketio.on("ice_candidate")
    def handle_candidate(data):

        emit(
            "ice_candidate",
            {
                "candidate": data["candidate"],
                "from": request.sid
            },
            room=data["target"]
        )

    # ==========================
    # Chat
    # ==========================
    @socketio.on("chat")
    def handle_chat(data):

        emit(
            "chat",
            data,
            room=data["room"]
        )

    # ==========================
    # Notification
    # ==========================
    @socketio.on("notification")
    def handle_notification(data):

        emit(
            "notification",
            data,
            room=data["room"]
        )

    # ==========================
    # Timer
    # ==========================
    @socketio.on("timer")
    def handle_timer(data):

        emit(
            "timer",
            data,
            room=data["room"]
        )