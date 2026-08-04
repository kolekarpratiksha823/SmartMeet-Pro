from flask import Blueprint, request, jsonify
from database import get_connection
import random

meeting = Blueprint("meeting", __name__)


# ==========================
# Create Meeting
# ==========================

@meeting.route("/create", methods=["POST"])
def create_meeting():

    data = request.get_json()

    host_email = data.get("email")

    meeting_id = "SM-" + str(random.randint(100000, 999999))

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO meetings(meeting_id, host_email)
        VALUES(?,?)
        """,
        (meeting_id, host_email)
    )

    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "meeting_id": meeting_id,
        "message": "Meeting Created Successfully"
    })


# ==========================
# Join Meeting
# ==========================

@meeting.route("/join", methods=["POST"])
def join_meeting():

    data = request.get_json()

    meeting_id = data.get("meeting_id")

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT * FROM meetings
        WHERE meeting_id=?
        """,
        (meeting_id,)
    )

    room = cursor.fetchone()

    conn.close()

    if room:

        return jsonify({
            "success": True,
            "meeting_id": meeting_id,
            "message": "Meeting Joined Successfully"
        })

    return jsonify({
        "success": False,
        "message": "Meeting Not Found"
    }), 404


# ==========================
# Get All Meetings
# ==========================

@meeting.route("/all", methods=["GET"])
def all_meetings():

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM meetings"
    )

    meetings = cursor.fetchall()

    conn.close()

    result = []

    for meeting in meetings:

        result.append({
            "meeting_id": meeting["meeting_id"],
            "host_email": meeting["host_email"]
        })

    return jsonify(result)