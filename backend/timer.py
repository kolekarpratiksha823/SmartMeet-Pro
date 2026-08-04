from flask import Blueprint, jsonify

timer = Blueprint("timer", __name__)

@timer.route("/", methods=["GET"])
def get_timer():
    return jsonify({
        "success": True,
        "message": "Timer API Working"
    })