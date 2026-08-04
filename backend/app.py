from flask import Flask
from flask_cors import CORS
from flask_socketio import SocketIO

from database import create_database
from auth import auth
from meeting import meeting
from timer import timer
from notification import notification
from socket_events import register_socket_events

# ==========================
# Flask App
# ==========================

app = Flask(__name__)

app.config["SECRET_KEY"] = "smartmeet"

CORS(app)

# ==========================
# SocketIO
# ==========================

socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    async_mode="threading"
)

# Register Socket Events
register_socket_events(socketio)

# ==========================
# Database
# ==========================

create_database()

# ==========================
# Blueprints
# ==========================

app.register_blueprint(auth, url_prefix="/auth")
app.register_blueprint(meeting, url_prefix="/meeting")
app.register_blueprint(timer, url_prefix="/timer")
app.register_blueprint(notification, url_prefix="/notification")

# ==========================
# Home Route
# ==========================

@app.route("/")
def home():
    return {
        "project": "SmartMeet Pro Backend",
        "status": "Running",
        "message": "Welcome to SmartMeet Pro"
    }

# ==========================
# Run Server
# ==========================

if __name__ == "__main__":
    socketio.run(
        app,
        host="0.0.0.0",
        port=5000,
        debug=True,
        allow_unsafe_werkzeug=True
    )