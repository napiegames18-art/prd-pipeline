from fastapi import APIRouter, Depends, UploadFile, File
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Session, Remark, StackOption
from services.parser import extract_text
from services.remark_engine import generate_remarks
from services.stack_selector import propose_stacks
from typing import List

router = APIRouter()


@router.post("/sessions/{session_id}/upload")
async def upload_file(session_id: str, file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        return {"error": "Session not found"}

    content = await file.read()
    text = extract_text(content, file.filename or "unknown.txt")
    session.problem_text = text
    session.status = "uploaded"

    remarks = generate_remarks(text)
    for r in remarks:
        remark = Remark(
            session_id=session_id,
            type=r["type"],
            text=r["text"],
            stage=2,
        )
        db.add(remark)

    await db.commit()

    summary = text[:300] + "..." if len(text) > 300 else text
    return {"text": text, "summary": summary}


class RemarkSubmit(BaseModel):
    text: str
    stage: int = 2


class RemarksRequest(BaseModel):
    remarks: List[RemarkSubmit]


@router.get("/sessions/{session_id}/remarks")
async def get_remarks(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Remark).where(Remark.session_id == session_id).order_by(Remark.stage)
    )
    remarks = result.scalars().all()
    return [
        {
            "id": r.id,
            "session_id": r.session_id,
            "type": r.type,
            "text": r.text,
            "user_response": r.user_response,
            "stage": r.stage,
        }
        for r in remarks
    ]


@router.post("/sessions/{session_id}/remarks")
async def submit_remarks(session_id: str, body: RemarksRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        return {"error": "Session not found"}

    for r in body.remarks:
        remark = Remark(
            session_id=session_id,
            type="user_input",
            text=r.text,
            user_response=r.text,
            stage=r.stage,
        )
        db.add(remark)

    all_remarks_result = await db.execute(
        select(Remark).where(Remark.session_id == session_id)
    )
    all_remarks = all_remarks_result.scalars().all()
    remarks_context = " ".join([r.text + " " + (r.user_response or "") for r in all_remarks])

    existing_stacks = await db.execute(
        select(StackOption).where(StackOption.session_id == session_id)
    )
    if not existing_stacks.scalars().first():
        stacks = propose_stacks(session.problem_text, remarks_context)
        for s in stacks:
            stack = StackOption(
                session_id=session_id,
                name=s["name"],
                domain=s["domain"],
                frontend=s["frontend"],
                backend=s["backend"],
                database=s["database"],
                deployment=s["deployment"],
                rationale=s["rationale"],
            )
            db.add(stack)

    session.status = "remarks_done"
    await db.commit()

    return [
        {
            "id": r.id,
            "session_id": r.session_id,
            "type": r.type,
            "text": r.text,
            "user_response": r.user_response,
            "stage": r.stage,
        }
        for r in all_remarks
    ]
