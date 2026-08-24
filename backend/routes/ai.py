# routes/ai.py — AI Task Assistant endpoint
#
# This file handles everything related to AI plan generation.
# It is kept separate from routes/tasks.py so each file stays focused.
#
# Flow:
#   1. Frontend calls POST /tasks/{task_id}/ai-plan
#   2. We look up the task in SQLite (404 if it doesn't exist)
#   3. We build a prompt describing the task and asking for a structured plan
#   4. We call the OpenAI API with that prompt
#   5. We parse and validate the JSON response
#   6. We return the plan to the frontend
#
# The API key lives in backend/.env and is loaded by python-dotenv.
# It is never sent to the frontend or logged anywhere.

import os
import json
from fastapi          import APIRouter, Depends, HTTPException
from sqlalchemy.orm   import Session
from database         import get_db
from models           import Task
from schemas          import AIPlanResponse
from openai           import OpenAI, OpenAIError
from dotenv           import load_dotenv

# Load the .env file so OPENAI_API_KEY is available via os.environ
load_dotenv()

router = APIRouter(prefix="/tasks", tags=["ai"])


def get_openai_client() -> OpenAI:
    """
    Create and return an OpenAI client.
    Raises a clear 500 error if the API key is missing so the developer
    knows exactly what to fix.
    """
    api_key = os.environ.get("OPENAI_API_KEY", "").strip()

    if not api_key or api_key == "your-openai-api-key-here":
        raise HTTPException(
            status_code=500,
            detail=(
                "OpenAI API key is not configured. "
                "Set OPENAI_API_KEY in backend/.env and restart the server."
            ),
        )

    return OpenAI(api_key=api_key)


def build_prompt(task: Task) -> str:
    """
    Build the text prompt we send to the AI.
    The more context we give it, the better the plan it returns.
    """
    # Gather all available task details
    lines = [f'Task title: "{task.title}"']

    if task.description:
        lines.append(f'Description: "{task.description}"')

    lines.append(f"Priority level: {task.priority}")

    if task.due_date:
        lines.append(f"Due date: {task.due_date}")

    task_context = "\n".join(lines)

    # The prompt instructs the AI to return ONLY valid JSON — no markdown, no prose.
    # We specify the exact JSON structure so it is easy to parse.
    return f"""You are a productivity assistant. Analyse the following task and create a detailed, actionable plan.

{task_context}

Respond with ONLY a valid JSON object — no markdown, no code fences, no explanation outside the JSON.
The JSON must follow this exact structure:

{{
  "objective": "A clear one-sentence summary of what needs to be accomplished",
  "steps": [
    {{
      "step": 1,
      "title": "Step title",
      "description": "What to do in this step and how to do it",
      "estimated_minutes": 30,
      "priority": "High"
    }}
  ],
  "prerequisites": [
    "Anything the user needs before starting"
  ],
  "tips": [
    "Efficiency tip or best practice"
  ],
  "completion_checklist": [
    "Item to verify before considering the task done"
  ]
}}

Rules:
- steps must be in the order they should be completed
- estimated_minutes must be a number (integer), not a string
- priority for each step must be one of: "High", "Medium", or "Low"
- prerequisites, tips, and completion_checklist are arrays of plain strings
- Provide between 3 and 8 steps
- Be specific and actionable — avoid vague advice"""


@router.post("/{task_id}/ai-plan", response_model=AIPlanResponse)
def generate_ai_plan(task_id: int, db: Session = Depends(get_db)):
    """
    POST /tasks/{task_id}/ai-plan — Generate an AI action plan for a task.

    What happens step by step:
    1. Look up the task by id. Return 404 if it doesn't exist.
    2. Build a detailed prompt from the task's title, description, priority,
       and due date.
    3. Send the prompt to OpenAI and request a JSON response.
    4. Parse the JSON and validate it against AIPlanResponse.
    5. Return the validated plan to the frontend.
    """
    # Step 1 — Validate the task exists
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if db_task is None:
        raise HTTPException(status_code=404, detail=f"Task {task_id} not found.")

    # Step 2 — Get OpenAI client (raises 500 if key is missing)
    client = get_openai_client()

    # Step 3 — Call the OpenAI API
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",   # fast and cost-effective; upgrade to gpt-4o for richer plans
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a productivity and project planning assistant. "
                        "You always respond with valid JSON exactly matching the "
                        "structure requested. Never include markdown or extra text."
                    ),
                },
                {
                    "role": "user",
                    "content": build_prompt(db_task),
                },
            ],
            # Ask OpenAI to guarantee valid JSON output
            response_format={"type": "json_object"},
            temperature=0.4,     # lower = more consistent / focused output
            max_tokens=2000,
        )
    except OpenAIError as e:
        # OpenAIError covers auth errors, rate limits, network issues, etc.
        raise HTTPException(
            status_code=502,
            detail=f"AI service error: {str(e)}",
        )

    # Step 4 — Extract and parse the JSON string from the response
    raw_content = response.choices[0].message.content or ""

    try:
        plan_data = json.loads(raw_content)
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=502,
            detail="AI returned an invalid response. Please try again.",
        )

    # Step 5 — Validate against our schema (raises 422 if shape is wrong)
    try:
        plan = AIPlanResponse(**plan_data)
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI response did not match the expected format. Please try again.",
        )

    return plan
