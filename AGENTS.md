# AGENTS.md

## Project

PRD Pipeline — Auto-generates deep, machine-actionable PRDs for AI code builders.
- **Stack:** FastAPI (Python 3.12) backend + React 18 / Vite / Tailwind / Zustand frontend
- **Storage:** SQLite via SQLAlchemy async (aiosqlite), auto-created at `data/prd_pipeline.db`
- **LLM Integration:** Anthropic Claude (primary) + OpenAI GPT-4o (fallback) + hardcoded templates (no key)
- **Entrypoint:** `src/backend/main.py` (FastAPI), `src/frontend/src/main.tsx` (Vite)

## Commands

- **Frontend dev:** `cd src/frontend && npm run dev` (port 5173)
- **Backend dev:** `cd src/backend && python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000`
- **Frontend build:** `cd src/frontend && npm run build`
- **Health check:** `curl http://127.0.0.1:8000/health`

## Architecture

```
prd-pipeline/
├── src/
│   ├── frontend/
│   │   └── src/
│   │       ├── components/
│   │       │   ├── PipelinePage.tsx    # Main orchestrator (all 6 stages)
│   │       │   ├── UploadZone.tsx      # Drag-drop file upload
│   │       │   ├── ChatStream.tsx      # AI remarks chat UI
│   │       │   ├── OptionCard.tsx      # Stack/solution selection cards
│   │       │   ├── PreviewPane.tsx     # HTML PRD preview
│   │       │   └── ExportButton.tsx    # PDF download trigger
│   │       ├── store/sessionStore.ts   # Zustand state (full pipeline)
│   │       └── lib/api.ts             # API client (all 8 endpoints)
│   ├── backend/
│   │   ├── main.py                    # FastAPI app, CORS, routers
│   │   ├── database.py                # Async SQLite (aiosqlite)
│   │   ├── models.py                  # 5 SQLAlchemy models
│   │   ├── routes/                    # 6 route modules
│   │   │   ├── sessions.py            # POST /api/sessions
│   │   │   ├── remarks.py             # POST upload + GET/POST remarks
│   │   │   ├── stacks.py              # GET/PATCH stacks
│   │   │   ├── solutions.py           # GET/PATCH solutions
│   │   │   ├── qa.py                  # GET/POST Q&A
│   │   │   └── prd.py                 # GET PRD HTML + PDF
│   │   └── services/                  # 7 service modules
│   │       ├── parser.py              # PDF/DOCX/TXT extraction (PyMuPDF, python-docx)
│   │       ├── remark_engine.py       # LLM → 3 structured remarks
│   │       ├── stack_selector.py      # LLM → 3 curated tech stacks
│   │       ├── solution_generator.py  # LLM → 4 diverse architectures
│   │       ├── qa_engine.py           # 6-category Q&A questions
│   │       ├── prd_compiler.py        # Jinja2 HTML → full PRD
│   │       └── pdf_export.py          # Weasyprint HTML→PDF
│   └── shared/types.ts               # Shared TypeScript interfaces
├── .env                               # ANTHROPIC_API_KEY, OPENAI_API_KEY, DATABASE_URL
└── requirements.txt                   # 13 Python packages
```

## Key Details

- **6-stage pipeline:** Upload → Remarks → Stack Selection → Solution Selection → Deep Q&A → PDF Export
- **All 9 API endpoints verified working** end-to-end
- **LLM fallback:** When no API key is set, all services return sensible hardcoded templates
- **Vite proxy:** Frontend proxies `/api/*` to `127.0.0.1:8000` (configured in `vite.config.ts`)
- **File parsing:** Supports PDF (PyMuPDF), DOCX (python-docx), TXT, MD
- **Diversity enforced:** 4 solutions differ in 2+ of: database, auth, deployment, data flow

## Conventions

- Backend: FastAPI async, SQLAlchemy async, Pydantic models
- Frontend: React functional components, Zustand for state, Tailwind utility classes
- All API responses are JSON; PRD output is Jinja2-rendered HTML
- Services fall back to templates when no LLM API key is configured
