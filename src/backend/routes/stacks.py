from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Session, StackOption

router = APIRouter()


@router.get("/sessions/{session_id}/stacks")
async def get_stacks(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(StackOption).where(StackOption.session_id == session_id)
    )
    stacks = result.scalars().all()
    return [
        {
            "id": s.id,
            "session_id": s.session_id,
            "name": s.name,
            "domain": s.domain,
            "frontend": s.frontend,
            "backend": s.backend,
            "database": s.database,
            "deployment": s.deployment,
            "rationale": s.rationale,
            "selected": s.selected,
        }
        for s in stacks
    ]


class StackSelect(BaseModel):
    selected_id: str


@router.patch("/sessions/{session_id}/stacks")
async def select_stack(session_id: str, body: StackSelect, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(StackOption).where(StackOption.session_id == session_id)
    )
    stacks = result.scalars().all()
    for s in stacks:
        s.selected = s.id == body.selected_id

    session_result = await db.execute(select(Session).where(Session.id == session_id))
    session = session_result.scalar_one_or_none()
    if session:
        session.status = "stack_selected"

    await db.commit()

    return [
        {
            "id": s.id,
            "session_id": s.session_id,
            "name": s.name,
            "domain": s.domain,
            "frontend": s.frontend,
            "backend": s.backend,
            "database": s.database,
            "deployment": s.deployment,
            "rationale": s.rationale,
            "selected": s.selected,
        }
        for s in stacks
    ]
