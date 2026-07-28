from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Session, QAAnswer
from services.qa_engine import generate_questions
from typing import List, Optional

router = APIRouter()


@router.get("/sessions/{session_id}/qa")
async def get_qa(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(QAAnswer).where(QAAnswer.session_id == session_id)
    )
    answers = result.scalars().all()

    if not answers:
        questions = generate_questions()
        return {"questions": questions, "answers": []}

    return {
        "questions": generate_questions(),
        "answers": [
            {
                "id": a.id,
                "session_id": a.session_id,
                "category": a.category,
                "selected_option": a.selected_option,
                "custom_text": a.custom_text,
            }
            for a in answers
        ],
    }


class QAAnswerSubmit(BaseModel):
    category: str
    selected_option: str
    custom_text: Optional[str] = ""


class QARequest(BaseModel):
    answers: List[QAAnswerSubmit]


@router.post("/sessions/{session_id}/qa")
async def submit_qa(session_id: str, body: QARequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        return {"error": "Session not found"}

    for a in body.answers:
        answer = QAAnswer(
            session_id=session_id,
            category=a.category,
            selected_option=a.selected_option,
            custom_text=a.custom_text or "",
        )
        db.add(answer)

    session.status = "qa_done"
    await db.commit()

    all_answers = await db.execute(
        select(QAAnswer).where(QAAnswer.session_id == session_id)
    )
    answers = all_answers.scalars().all()
    return [
        {
            "id": a.id,
            "session_id": a.session_id,
            "category": a.category,
            "selected_option": a.selected_option,
            "custom_text": a.custom_text,
        }
        for a in answers
    ]
