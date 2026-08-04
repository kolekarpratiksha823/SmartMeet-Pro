from flask import Blueprint, jsonify

notification = Blueprint("notification", __name__)

@notification.route("/", methods=["GET"])
def get_notification():
    return jsonify({
        "success": True,
        "message": "Notification API Working"
    })