import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Boolean, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


def gen_uuid():
    return str(uuid.uuid4())


def utcnow():
    return datetime.now(timezone.utc)


class Session(Base):
    __tablename__ = "sessions"

    id = Column(String, primary_key=True, default=gen_uuid)
    status = Column(String, default="created")
    problem_text = Column(Text, default="")
    created_at = Column(DateTime, default=utcnow)

    remarks = relationship("Remark", back_populates="session", cascade="all, delete-orphan")
    stacks = relationship("StackOption", back_populates="session", cascade="all, delete-orphan")
    solutions = relationship("SolutionOption", back_populates="session", cascade="all, delete-orphan")
    qa_answers = relationship("QAAnswer", back_populates="session", cascade="all, delete-orphan")


class Remark(Base):
    __tablename__ = "remarks"

    id = Column(String, primary_key=True, default=gen_uuid)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    type = Column(String, nullable=False)
    text = Column(Text, nullable=False)
    user_response = Column(Text, default="")
    stage = Column(Integer, default=2)

    session = relationship("Session", back_populates="remarks")


class StackOption(Base):
    __tablename__ = "stack_options"

    id = Column(String, primary_key=True, default=gen_uuid)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    name = Column(String, nullable=False)
    domain = Column(String, default="")
    frontend = Column(String, default="")
    backend = Column(String, default="")
    database = Column(String, default="")
    deployment = Column(String, default="")
    rationale = Column(Text, default="")
    selected = Column(Boolean, default=False)

    session = relationship("Session", back_populates="stacks")


class SolutionOption(Base):
    __tablename__ = "solution_options"

    id = Column(String, primary_key=True, default=gen_uuid)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    title = Column(String, nullable=False)
    architecture = Column(Text, default="")
    modules = Column(Text, default="[]")
    data_flow = Column(Text, default="")
    build_time = Column(String, default="")
    differentiators = Column(Text, default="[]")
    selected = Column(Boolean, default=False)

    session = relationship("Session", back_populates="solutions")


class QAAnswer(Base):
    __tablename__ = "qa_answers"

    id = Column(String, primary_key=True, default=gen_uuid)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    category = Column(String, nullable=False)
    selected_option = Column(String, nullable=False)
    custom_text = Column(Text, default="")

    session = relationship("Session", back_populates="qa_answers")
