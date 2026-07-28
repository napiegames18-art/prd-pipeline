def generate_questions() -> list[dict]:
    return [
        {
            "category": "user_roles",
            "question": "Who are the users of this application?",
            "options": ["Admin only", "Admin + Editor", "Admin + Editor + Viewer", "Custom"],
        },
        {
            "category": "data_sources",
            "question": "Where does input data come from?",
            "options": ["User input", "External API", "Database", "File upload"],
        },
        {
            "category": "security",
            "question": "What authentication method should be used?",
            "options": ["JWT token", "OAuth2", "Session cookie", "API key"],
        },
        {
            "category": "performance",
            "question": "What is the target response time?",
            "options": ["< 100ms", "100ms - 1s", "1-5s", "Batch acceptable"],
        },
        {
            "category": "output_format",
            "question": "What is the primary output format?",
            "options": ["PDF", "Web page", "JSON API", "Mobile screen"],
        },
        {
            "category": "integrations",
            "question": "Any external integrations needed?",
            "options": ["None", "Slack webhook", "Email service", "External analytics"],
        },
    ]
