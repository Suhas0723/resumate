from flask import Flask
from flask_cors import CORS

from config import Config
from extensions import db, migrate
from routes import api

from flask_migrate import Migrate
from extensions import db



def create_app():
    app = Flask(__name__)
    cfg = Config()
    migrate = Migrate(app, db)

    app.config.from_mapping(
        SECRET_KEY=cfg.SECRET_KEY,
        SQLALCHEMY_DATABASE_URI=cfg.SQLALCHEMY_DATABASE_URI,
        SQLALCHEMY_TRACK_MODIFICATIONS=cfg.SQLALCHEMY_TRACK_MODIFICATIONS,
    )

    # Allow React dev server to call the API and send session cookies.
    CORS(app, resources={r"/api/*": {
        "origins": ["http://localhost:5173"],
        "supports_credentials": True,
    }})
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    app.config["SESSION_COOKIE_HTTPONLY"] = True

    db.init_app(app)
    migrate.init_app(app, db)

    # Import models so Flask-Migrate can discover them
    import models  # noqa: F401

    app.register_blueprint(api)
    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True)
