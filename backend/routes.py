from flask import Blueprint, request, jsonify, redirect, session
from extensions import db
from models import User
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
import os
import requests


api = Blueprint("api", __name__, url_prefix="/api")
ph = PasswordHasher()
GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")

def hash_password(password: str):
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

    session["user_id"] = user.id
    return jsonify({"ok": True}), 200


@api.route("/auth/github")
def github_login():
    github_auth_url = (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={GITHUB_CLIENT_ID}"
        f"&scope=read:user,user:email,repo"
    )
    return redirect(github_auth_url)

@api.route("/auth/oauth/github")
def github_callback():
    code = request.args.get("code")
    if not code:
        return jsonify({"ok": False, "error": "No code provided"}), 400
    
    token_res = requests.post(
        "https://github.com/login/oauth/access_token",
        headers={"Accept": "application/json"},
        data={
            "client_id": GITHUB_CLIENT_ID,
            "client_secret": GITHUB_CLIENT_SECRET,
            "code": code,
        }
    )

    access_token = token_res.json().get("access_token")
    if not access_token:
        return jsonify({"ok": False, "error": "GitHub auth failed"}), 400
    
    github_user = requests.get(
        "https://api.github.com/user",
        headers={"Authorization": f"Bearer {access_token}"}
    ).json()


    github_email = github_user.get("email")
    github_id = str(github_user.get("id"))
    username = github_user.get("login")

    user = User.query.filter_by(email=github_email).first()
    if not user:
        user = User(
            email=github_email,
            password_hash="", 
            github_id=github_id,
            github_username=username,
            github_token=access_token
        )
        db.session.add(user)
    else:
        user.github_token = access_token
        user.github_id = github_id

    db.session.commit()

    session["user_id"] = user.id
    return redirect("http://localhost:5173/dashboard")


