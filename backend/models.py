from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)

    branch = Column(String(100))
    year = Column(Integer)
    cgpa = Column(Float)

    skills = Column(Text)
    interests = Column(Text)
    career_domain = Column(String(100))

    created_at = Column(DateTime, default=datetime.utcnow)

    saved_opportunities = relationship(
        "SavedOpportunity",
        back_populates="user",
        cascade="all, delete-orphan"
    )


class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    organization = Column(String(150), nullable=False)

    type = Column(String(50), nullable=False)
    category = Column(String(100))

    location = Column(String(100))
    description = Column(Text)

    required_skills = Column(Text)

    difficulty = Column(String(50))
    eligibility = Column(Text)

    min_cgpa = Column(Float)
    min_year = Column(Integer)

    deadline = Column(DateTime)
    posted_at = Column(DateTime, default=datetime.utcnow)


class SavedOpportunity(Base):
    __tablename__ = "saved_opportunities"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    opportunity_id = Column(
        Integer,
        ForeignKey("opportunities.id"),
        nullable=False
    )

    saved_at = Column(DateTime, default=datetime.utcnow)

    user = relationship(
        "User",
        back_populates="saved_opportunities"
    )


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    opportunity_id = Column(
        Integer,
        ForeignKey("opportunities.id"),
        nullable=False
    )

    status = Column(
        String(50),
        default="draft"
    )

    applied_at = Column(
        DateTime,
        default=datetime.utcnow
    )