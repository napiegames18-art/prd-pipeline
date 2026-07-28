from contextlib import asynccontextmanager
from dotenv import load_dotenv
import os

load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "prd_artifacts")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database import init_db
from routes import sessions, remarks, stacks, solutions, qa, prd


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    await init_db()
    yield


app = FastAPI(title="PRD Pipeline", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/prd_artifacts", StaticFiles(directory=ARTIFACTS_DIR), name="artifacts")

app.include_router(sessions.router, prefix="/api")
app.include_router(remarks.router, prefix="/api")
app.include_router(stacks.router, prefix="/api")
app.include_router(solutions.router, prefix="/api")
app.include_router(qa.router, prefix="/api")
app.include_router(prd.router, prefix="/api")


@app.get("/health")
async def health():
    return {"status": "ok"}
