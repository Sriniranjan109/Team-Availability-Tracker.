import sqlite3
from pathlib import Path
from flask import Flask, render_template, jsonify, request

app = Flask(__name__)
DB = Path(__file__).with_name("team.db")

def connect():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

def initialize():
    with connect() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                available INTEGER NOT NULL DEFAULT 1
            )
        """)
        count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        if count == 0:
            users = [
                ("Oliver", "Senior Developer", 1),
                ("Samantha Chen", "UX Designer", 0),
                ("Taylor", "Project Manager", 1),
                ("Garcia", "Marketing Lead", 0)
            ]
            conn.executemany(
                "INSERT INTO users (name, role, available) VALUES (?, ?, ?)",
                users
            )

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/users", methods=["GET"])
def get_users():
    with connect() as conn:
        users = conn.execute(
            "SELECT id, name, role, available FROM users ORDER BY id"
        ).fetchall()
    return jsonify([dict(user) for user in users])

@app.route("/api/users/<int:user_id>", methods=["PATCH"])
def update_user(user_id):
    data = request.get_json(silent=True) or {}
    available = data.get("available")

    if not isinstance(available, bool):
        return jsonify({"error": "available must be true or false"}), 400

    with connect() as conn:
        cursor = conn.execute(
            "UPDATE users SET available = ? WHERE id = ?",
            (int(available), user_id)
        )
        if cursor.rowcount == 0:
            return jsonify({"error": "User not found"}), 404

        user = conn.execute(
            "SELECT id, name, role, available FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

    return jsonify(dict(user))

initialize()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5004, debug=False)
