import os
import json
import httpx

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")


def generate_solutions(problem_text: str, selected_stack: str) -> list[dict]:
    if ANTHROPIC_API_KEY:
        return _call_anthropic_solutions(problem_text, selected_stack)
    elif OPENAI_API_KEY:
        return _call_openai_solutions(problem_text, selected_stack)
    else:
        return _fallback_solutions(selected_stack)


def _call_anthropic_solutions(problem_text: str, selected_stack: str) -> list[dict]:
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
                "max_tokens": 3000,
                "messages": [
                    {
                        "role": "user",
                        "content": f"""Generate exactly 4 distinct architectural solutions using the "{selected_stack}" stack.
Each solution: title, architecture, modules (array), data_flow, build_time, differentiators (array).
Enforce diversity: each solution must differ in 2+ of: database, auth, deployment, data flow.

Problem: {problem_text[:3000]}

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
        return _fallback_solutions(selected_stack)


def _call_openai_solutions(problem_text: str, selected_stack: str) -> list[dict]:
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
                    {"role": "system", "content": "You are a software architect. Output only valid JSON."},
                    {
                        "role": "user",
                        "content": f"""Generate exactly 4 distinct architectural solutions using the "{selected_stack}" stack.
Each solution: title, architecture, modules (array), data_flow, build_time, differentiators (array).
Enforce diversity: each solution must differ in 2+ of: database, auth, deployment, data flow.

Problem: {problem_text[:3000]}

Output ONLY valid JSON array.""",
                    },
                ],
                "temperature": 0.8,
            },
            timeout=30,
        )
        data = resp.json()
        text = data["choices"][0]["message"]["content"]
        return json.loads(text)
    except Exception:
        return _fallback_solutions(selected_stack)


def _fallback_solutions(selected_stack: str) -> list[dict]:
    return [
        {
            "title": "REST API with JWT Auth + PostgreSQL",
            "architecture": f"React frontend → Express REST API → JWT middleware → PostgreSQL → {selected_stack}",
            "modules": ["Auth Module", "API Gateway", "Data Layer", "Export Engine", "Frontend UI"],
            "data_flow": "Client sends request → JWT validated → Business logic executed → Database queried → JSON response returned",
            "build_time": "3-4 hours",
            "differentiators": ["REST API pattern", "JWT token auth", "PostgreSQL persistence", "Session-based state"],
        },
        {
            "title": "WebSocket Real-Time with OAuth2",
            "architecture": f"React frontend → Socket.io gateway → OAuth2 provider → Redis pub/sub → PostgreSQL",
            "modules": ["WebSocket Server", "OAuth2 Handler", "Event Bus", "Cache Layer", "Frontend Dashboard"],
            "data_flow": "Client connects via WebSocket → OAuth2 token validated → Event published → All clients receive update",
            "build_time": "4-5 hours",
            "differentiators": ["WebSocket protocol", "OAuth2 authentication", "Redis pub/sub", "Event-driven architecture"],
        },
        {
            "title": "Serverless Edge Functions with API Key Auth",
            "architecture": f"React frontend → Cloudflare Workers → API Key auth → D1 SQLite → KV cache",
            "modules": ["Edge Function Layer", "API Key Validator", "D1 Database Client", "KV Cache Manager", "Frontend SPA"],
            "data_flow": "Client request → Edge function invoked → API key validated → Query D1/SQLite → Response cached at edge",
            "build_time": "2-3 hours",
            "differentiators": ["Serverless deployment", "API key auth", "SQLite at edge", "Global CDN caching"],
        },
        {
            "title": "Batch Pipeline with Message Queue",
            "architecture": f"React frontend → FastAPI → Celery workers → RabbitMQ → PostgreSQL → PDF export",
            "modules": ["Task Queue Producer", "Worker Pool", "Result Store", "PDF Generator", "Frontend Monitor"],
            "data_flow": "User submits job → Task queued → Worker picks up → Processing done → Result stored → PDF generated → User notified",
            "build_time": "4-6 hours",
            "differentiators": ["Batch processing", "Message queue", "Async task execution", "Background PDF generation"],
        },
    ]
