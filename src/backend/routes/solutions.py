import json
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Session, StackOption, SolutionOption
from services.solution_generator import generate_solutions

router = APIRouter()


@router.get("/sessions/{session_id}/solutions")
async def get_solutions(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SolutionOption).where(SolutionOption.session_id == session_id)
    )
    solutions = result.scalars().all()

    if not solutions:
        session_result = await db.execute(select(Session).where(Session.id == session_id))
        session = session_result.scalar_one_or_none()
        stack_result = await db.execute(
            select(StackOption).where(StackOption.session_id == session_id, StackOption.selected == True)
        )
        selected_stack = stack_result.scalar_one_or_none()

        if session and selected_stack:
            sols = generate_solutions(session.problem_text, selected_stack.name)
            for sol in sols:
                solution = SolutionOption(
                    session_id=session_id,
                    title=sol["title"],
                    architecture=sol["architecture"],
                    modules=json.dumps(sol["modules"]),
                    data_flow=sol["data_flow"],
                    build_time=sol["build_time"],
                    differentiators=json.dumps(sol["differentiators"]),
                )
                db.add(solution)
            await db.commit()
            result = await db.execute(
                select(SolutionOption).where(SolutionOption.session_id == session_id)
            )
            solutions = result.scalars().all()

    return [
        {
            "id": s.id,
            "session_id": s.session_id,
            "title": s.title,
            "architecture": s.architecture,
            "modules": json.loads(s.modules),
            "data_flow": s.data_flow,
            "build_time": s.build_time,
            "differentiators": json.loads(s.differentiators),
            "selected": s.selected,
        }
        for s in solutions
    ]


class SolutionSelect(BaseModel):
    selected_id: str


@router.patch("/sessions/{session_id}/solutions")
async def select_solution(session_id: str, body: SolutionSelect, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SolutionOption).where(SolutionOption.session_id == session_id)
    )
    solutions = result.scalars().all()
    for s in solutions:
        s.selected = s.id == body.selected_id

    session_result = await db.execute(select(Session).where(Session.id == session_id))
    session = session_result.scalar_one_or_none()
    if session:
        session.status = "solution_selected"

    await db.commit()

    return [
        {
            "id": s.id,
            "session_id": s.session_id,
            "title": s.title,
            "architecture": s.architecture,
            "modules": json.loads(s.modules),
            "data_flow": s.data_flow,
            "build_time": s.build_time,
            "differentiators": json.loads(s.differentiators),
            "selected": s.selected,
        }
        for s in solutions
    ]
