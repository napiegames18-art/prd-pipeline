import os
from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Session, Remark, StackOption, SolutionOption, QAAnswer
from services.prd_compiler import compile_prd
from services.pdf_export import export_pdf, save_artifact

router = APIRouter()


async def gather_session_data(session_id: str, db: AsyncSession):
    session_r = await db.execute(select(Session).where(Session.id == session_id))
    session = session_r.scalar_one_or_none()

    remarks_r = await db.execute(
        select(Remark).where(Remark.session_id == session_id)
    )
    remarks = remarks_r.scalars().all()

    stacks_r = await db.execute(
        select(StackOption).where(StackOption.session_id == session_id)
    )
    stacks = stacks_r.scalars().all()
    selected_stack = next((s for s in stacks if s.selected), None)

    solutions_r = await db.execute(
        select(SolutionOption).where(SolutionOption.session_id == session_id)
    )
    solutions = solutions_r.scalars().all()
    selected_solution = next((s for s in solutions if s.selected), None)

    qa_r = await db.execute(
        select(QAAnswer).where(QAAnswer.session_id == session_id)
    )
    qa_answers = qa_r.scalars().all()

    return {
        "session": session,
        "remarks": remarks,
        "selected_stack": selected_stack,
        "selected_solution": selected_solution,
        "qa_answers": qa_answers,
    }


@router.get("/sessions/{session_id}/prd")
async def get_prd(session_id: str, db: AsyncSession = Depends(get_db)):
    from fastapi.responses import HTMLResponse
    data = await gather_session_data(session_id, db)
    if not data["session"]:
        return HTMLResponse("<h1>Session not found</h1>", status_code=404)

    html = compile_prd(data)
    return HTMLResponse(content=html)


@router.get("/sessions/{session_id}/prd.pdf")
async def get_prd_pdf(session_id: str, db: AsyncSession = Depends(get_db)):
    data = await gather_session_data(session_id, db)
    if not data["session"]:
        return Response(content=b'{"error":"Session not found"}', status_code=404, media_type="application/json")

    html = compile_prd(data)
    content, media_type, is_pdf = export_pdf(html)

    filename = save_artifact(content, session_id, is_pdf)

    download_name = "PRD.pdf" if is_pdf else "PRD.html"
    return Response(
        content=content,
        media_type=media_type,
        headers={
            "Content-Disposition": f'attachment; filename="{download_name}"',
            "X-Saved-File": filename,
        },
    )
