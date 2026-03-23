from flask import Blueprint, request, jsonify
from extensions import db
from models import User
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError



api = Blueprint("api", __name__, url_prefix="/api")
ph = PasswordHasher()
def hash_password(password: str) -> str:
    return ph.hash(password)

def verify_password(stored_hash: str, password: str) -> bool:
    try:
        return ph.verify(stored_hash, password)
    except VerifyMismatchError:
        return False
    
@api.post("/auth/signup")
def signup():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or len(password) < 8:
        return jsonify({"ok": False, "error": "Invalid email or password"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"ok": False, "error": "Email already in use"}), 409

    user = User(email=email, password_hash=hash_password(password))
    db.session.add(user)
    db.session.commit()

    return jsonify({"ok": True}), 201

@api.post("/auth/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first()
    if not user or not verify_password(user.password_hash, password):
        return jsonify({"ok": False, "error": "Invalid credentials"}), 401

    return jsonify({"ok": True}), 200
