import os
import json
import httpx

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")


def propose_stacks(problem_text: str, remarks_context: str = "") -> list[dict]:
    if ANTHROPIC_API_KEY:
        return _call_anthropic_stacks(problem_text, remarks_context)
    elif OPENAI_API_KEY:
        return _call_openai_stacks(problem_text, remarks_context)
    else:
        return _fallback_stacks(problem_text)


def _call_anthropic_stacks(problem_text: str, remarks_context: str) -> list[dict]:
    try:
        resp = httpx.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": "claude-3-5-sonnet-20241022",
                "max_tokens": 2048,
                "messages": [
                    {
                        "role": "user",
                        "content": f"""Propose exactly 3 tech stacks for this problem as a JSON array.
Each stack: name, domain, frontend, backend, database, deployment, rationale (200+ words).

Problem: {problem_text[:3000]}
User remarks: {remarks_context[:1000]}

Output ONLY valid JSON array.""",
                    }
                ],
            },
            timeout=30,
        )
        data = resp.json()
        text = data["content"][0]["text"]
        return json.loads(text)
    except Exception:
        return _fallback_stacks(problem_text)


def _call_openai_stacks(problem_text: str, remarks_context: str) -> list[dict]:
    try:
        resp = httpx.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": "gpt-4o",
                "messages": [
                    {"role": "system", "content": "You are a senior solutions architect. Output only valid JSON."},
                    {
                        "role": "user",
                        "content": f"""Propose exactly 3 tech stacks for this problem as a JSON array.
Each stack: name, domain, frontend, backend, database, deployment, rationale (200+ words).

Problem: {problem_text[:3000]}
User remarks: {remarks_context[:1000]}

Output ONLY valid JSON array.""",
                    },
                ],
                "temperature": 0.7,
            },
            timeout=30,
        )
        data = resp.json()
        text = data["choices"][0]["message"]["content"]
        return json.loads(text)
    except Exception:
        return _fallback_stacks(problem_text)


def _fallback_stacks(problem_text: str) -> list[dict]:
    return [
        {
            "name": "Web SaaS",
            "domain": "Web / SaaS",
            "frontend": "React 18 + Vite + Tailwind",
            "backend": "Node.js + Express",
            "database": "PostgreSQL 16",
            "deployment": "Docker + Vercel",
            "rationale": "Best for rapid UI iteration and real-time updates. React ecosystem provides mature component libraries, Vite offers instant HMR for fast development cycles, and Express keeps the backend lightweight. PostgreSQL provides robust relational data modeling with ACID compliance. This stack is ideal for hackathons where speed of delivery matters most.",
        },
        {
            "name": "ML Pipeline",
            "domain": "ML / Data Pipeline",
            "frontend": "Streamlit / Dash",
            "backend": "Python + FastAPI + Celery",
            "database": "PostgreSQL + Redis",
            "deployment": "Docker + Render",
            "rationale": "Optimized for data processing, model inference, and batch jobs. FastAPI provides async high-performance API endpoints, Celery handles background task processing, and Redis serves as both cache and message broker. Streamlit enables rapid prototyping of data-heavy interfaces without frontend complexity.",
        },
        {
            "name": "Real-Time Mobile",
            "domain": "Real-Time / Mobile",
            "frontend": "React Native + Expo",
            "backend": "Node.js + Socket.io",
            "database": "MongoDB + Redis",
            "deployment": "Docker + AWS Lambda",
            "rationale": "Built for real-time messaging, mobile-first UX, and event-driven scale. React Native enables cross-platform mobile development from a single codebase, Socket.io provides WebSocket-based real-time communication, and MongoDB offers flexible document storage for rapidly evolving schemas.",
        },
    ]
