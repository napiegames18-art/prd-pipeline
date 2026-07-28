from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Session

router = APIRouter()


@router.post("/sessions")
async def create_session(db: AsyncSession = Depends(get_db)):
    session = Session()
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return {"id": session.id, "status": session.status, "created_at": session.created_at.isoformat()}


@router.get("/sessions/{session_id}")
async def get_session(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        return {"error": "Session not found"}
    return {"id": session.id, "status": session.status, "created_at": session.created_at.isoformat()}
