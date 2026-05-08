from datetime import datetime
from extensions import db
import json


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    first_name = db.Column(db.String(255), nullable=False)
    last_name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(500), nullable=False)
    github_id = db.Column(db.String(50), unique=True, nullable=True)
    github_username = db.Column(db.String(100), nullable=True)
    github_token = db.Column(db.String(255), nullable=True)
    phone = db.Column(db.String(64), unique=True, nullable=True)
    street = db.Column(db.String(255))
    city = db.Column(db.String(255))
    state = db.Column(db.String(255))
    postal_code = db.Column(db.Integer())

    github_projects = db.relationship(
        "GitHubProject", back_populates="user", cascade="all, delete-orphan"
    )


class GitHubProject(db.Model):
    __tablename__ = "github_projects"

    id            = db.Column(db.Integer, primary_key=True)
    user_id       = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    synced_at     = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    repo_name     = db.Column(db.String(255), nullable=False)
    repo_url      = db.Column(db.String(500), nullable=False)
    homepage      = db.Column(db.String(500), nullable=True)
    description   = db.Column(db.Text, nullable=True)

    stars         = db.Column(db.Integer, default=0)
    forks         = db.Column(db.Integer, default=0)
    open_issues   = db.Column(db.Integer, default=0)
    open_prs      = db.Column(db.Integer, default=0)
    contributors  = db.Column(db.Integer, default=0)
    last_updated  = db.Column(db.String(64), nullable=True)
    license       = db.Column(db.String(128), nullable=True)

    languages     = db.Column(db.Text, default="[]")   # JSON list
    frameworks    = db.Column(db.Text, default="[]")   # JSON list
    apis          = db.Column(db.Text, default="[]")   # JSON list
    topics        = db.Column(db.Text, default="[]")   # JSON list
    traits        = db.Column(db.Text, default="[]")   # JSON list
    commit_stats  = db.Column(db.Text, default="{}")   # JSON dict
    releases      = db.Column(db.Text, default="{}")   # JSON dict

    domain        = db.Column(db.String(255), nullable=True)

    bullets       = db.Column(db.Text, default="[]")   # JSON list

    user = db.relationship("User", back_populates="github_projects")


    def set_json(self, field: str, value):
        setattr(self, field, json.dumps(value))

    def get_json(self, field: str):
        raw = getattr(self, field) or "[]"
        try:
            return json.loads(raw)
        except Exception:
            return []

    def to_dict(self) -> dict:
        return {
            "name":         self.repo_name,
            "description":  self.description or "",
            "url":          self.repo_url,
            "homepage":     self.homepage or "",
            "stars":        self.stars,
            "forks":        self.forks,
            "open_issues":  self.open_issues,
            "open_prs":     self.open_prs,
            "contributors": self.contributors,
            "last_updated": self.last_updated or "",
            "license":      self.license,
            "domain":       self.domain or "",
            "synced_at":    self.synced_at.isoformat() if self.synced_at else None,
            "languages":    self.get_json("languages"),
            "frameworks":   self.get_json("frameworks"),
            "apis":         self.get_json("apis"),
            "topics":       self.get_json("topics"),
            "traits":       self.get_json("traits"),
            "commit_stats": json.loads(self.commit_stats or "{}"),
            "releases":     json.loads(self.releases or "{}"),
            "bullets":      self.get_json("bullets"),
        }


class Resume(db.Model):
    __tablename__ = "resumes"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    title = db.Column(db.String(255), nullable=False, default="Untitled Resume")
    data = db.Column(db.Text, nullable=False, default="{}")
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at   = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


    user = db.relationship("User", backref=db.backref("resumes", lazy=True))


    def to_dict(self):
        return {
            "id":         self.id,
            "title":      self.title,
            "data":       json.loads(self.data),
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }

