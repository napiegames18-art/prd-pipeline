import os
import json
import httpx

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")


def generate_remarks(problem_text: str) -> list[dict]:
    if ANTHROPIC_API_KEY:
        return _call_anthropic_remarks(problem_text)
    elif OPENAI_API_KEY:
        return _call_openai_remarks(problem_text)
    else:
        return _fallback_remarks(problem_text)


def _call_anthropic_remarks(problem_text: str) -> list[dict]:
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
                "max_tokens": 1024,
                "messages": [
                    {
                        "role": "user",
                        "content": f"""Given this problem statement, produce exactly 3 remarks as a JSON array.
Each remark has "type" (one of: clarification, scope_challenge, assumption) and "text".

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
        return _fallback_remarks(problem_text)


def _call_openai_remarks(problem_text: str) -> list[dict]:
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
                    {
                        "role": "system",
                        "content": "You are a product architect. Output only valid JSON.",
                    },
                    {
                        "role": "user",
                        "content": f"""Given this problem statement, produce exactly 3 remarks as a JSON array.
Each remark has "type" (one of: clarification, scope_challenge, assumption) and "text".

Problem: {problem_text[:3000]}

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
        return _fallback_remarks(problem_text)


def _fallback_remarks(problem_text: str) -> list[dict]:
    return [
        {
            "type": "clarification",
            "text": "What is the primary target audience for this solution? Are there specific user segments to prioritize?",
        },
        {
            "type": "scope_challenge",
            "text": "Consider narrowing the initial scope to an MVP — what is the single most impactful feature to build first?",
        },
        {
            "type": "assumption",
            "text": "This assumes the solution will be web-based. Should mobile or desktop platforms also be considered?",
        },
    ]
