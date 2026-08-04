from flask import Blueprint, request, jsonify
from database import get_connection

auth = Blueprint("auth", __name__)


@auth.route("/register", methods=["POST"])
def register():

    data = request.json

    fullname = data["fullname"]
    email = data["email"]
    password = data["password"]

    conn = get_connection()
    cursor = conn.cursor()

    try:

        cursor.execute(
            "INSERT INTO users(fullname,email,password) VALUES(?,?,?)",
            (fullname, email, password)
        )

        conn.commit()

        return jsonify({
            "message":"Registration Successful"
        })

    except:

        return jsonify({
            "message":"Email Already Exists"
        }),400

    finally:

        conn.close()



@auth.route("/login", methods=["POST"])
def login():

    data = request.json

    email = data["email"]
    password = data["password"]

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM users WHERE email=? AND password=?",
        (email,password)
    )

    user = cursor.fetchone()

    conn.close()

    if user:

        return jsonify({

            "message":"Login Successful"

        })

    return jsonify({

        "message":"Invalid Email or Password"

    }),401