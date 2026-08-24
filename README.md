# AI-Powered Personal Task Manager

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)

A modern, full-stack productivity web application that pairs task management with generative AI decomposition. The **AI-Powered Personal Task Manager** helps users overcome task paralysis and planning friction by transforming complex, high-level tasks into structured, actionable execution plans with time estimates, prerequisites, priority tags, and quality checklists.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [AI Task Assistant](#3-ai-task-assistant)
4. [Tech Stack](#4-tech-stack)
5. [Application Architecture](#5-application-architecture)
6. [Project Structure](#6-project-structure)
7. [Getting Started](#7-getting-started)
8. [Environment Variables](#8-environment-variables)
9. [Running the Application Locally](#9-running-the-application-locally)
10. [API Endpoints](#10-api-endpoints)
11. [Example AI Task Plan](#11-example-ai-task-plan)
12. [Future Improvements](#12-future-improvements)
13. [Lessons Learned](#13-lessons-learned)

---

## 1. Project Overview

Standard to-do lists record *what* needs to be done, but they rarely solve the hardest problem in personal productivity: **how to start**. Large or ambiguous tasks often lead to procrastination due to unclear requirements and unknown time commitments.

The **AI-Powered Personal Task Manager** solves this by providing a unified workflow:
- **Core CRUD Task Operations**: Fast, intuitive interface to track, organize, and prioritize daily work.
- **Context-Aware AI Breakdown Engine**: An integrated planning assistant powered by OpenAI's `gpt-4o-mini` that analyzes the title, description, priority, and deadline of any task to generate a chronological, step-by-step execution roadmap.
- **Robust End-to-End Type Safety**: Data structures are strictly typed across the entire stack—from SQLAlchemy database models to FastAPI Pydantic schemas, and mirrored in TypeScript interfaces on the client.

---

## 2. Features

### Task Management
- **Create Tasks**: Add tasks with title, rich description, priority level (`low`, `medium`, `high`), and optional due date.
- **View & Monitor**: Clean list and card view displaying task metadata, color-coded priority badges, and formatted due dates.
- **Inline Editing**: Update title, description, priority, and due date without losing completion state or creation timestamps.
- **Toggle Status**: Instant one-click toggle between active and completed states.
- **Delete Tasks**: Remove tasks permanently with confirmation safeguards.

### Search, Filters & Dashboard
- **Live Search**: Client-side instant search filtering across task titles and descriptions.
- **Priority Filtering**: Filter by `All`, `Low`, `Medium`, or `High` priority.
- **Status Filtering**: Filter by `All`, `Active`, or `Completed` tasks.
- **Productivity Dashboard**: Real-time summary statistics displaying:
  - **Total Tasks**
  - **Completed Tasks**
  - **Active Tasks**
  - **High Priority Tasks**

### User Interface & Experience
- **Responsive Design**: Fluid layout optimized for desktops, tablets, and mobile devices.
- **Shimmer Loading Skeletons**: Smooth perceived performance during API requests.
- **Accessible Modal System**: AI Plan modal featuring keyboard navigation (`Escape` to close), background scroll locking, and ARIA roles.
- **Graceful Error Handling**: User-friendly alerts with retry capabilities if the backend is unreachable.

---

## 3. AI Task Assistant

The AI Task Assistant transforms broad task definitions into clear, manageable action items. Clicking **"AI Plan"** on any task triggers an intelligent prompt construction pipeline on the backend.

```
┌─────────────────┐       POST /tasks/{id}/ai-plan        ┌─────────────────┐
│                 │ ────────────────────────────────────> │                 │
│  React Frontend │                                       │ FastAPI Backend │
│   (Task Card)   │ <──────────────────────────────────── │                 │
└─────────────────┘             Validated JSON            └────────┬────────┘
                                                                   │
                                                Prompt + Context   │ Structured JSON
                                                (Strict JSON mode) │ (gpt-4o-mini)
                                                                   ▼
                                                          ┌─────────────────┐
                                                          │   OpenAI API    │
                                                          └─────────────────┘
```

### Generated Plan Components:
1. **Objective**: A concise, 1-sentence mission statement summarizing the task goal.
2. **Action Steps**: Chronologically ordered sub-steps featuring:
   - Step title and detailed implementation guidance
   - Numeric time estimates in minutes (`estimated_minutes`)
   - Step-specific priority tags (`High`, `Medium`, `Low`)
3. **Total Estimated Time**: Dynamically calculated duration across all steps (e.g., `2h 15m`).
4. **Prerequisites**: Tools, access permissions, dependencies, or information needed before starting.
5. **Efficiency Tips**: Best practices, productivity shortcuts, and pitfalls to avoid.
6. **Completion Checklist**: Verification criteria to guarantee quality before marking the task complete.

---

## 4. Tech Stack

### Frontend
- **Framework**: [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: Modern CSS / [Tailwind CSS](https://tailwindcss.com/) design system with CSS custom properties and responsive utility layouts.

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Asynchronous ASGI framework)
- **Language**: [Python 3.10+](https://www.python.org/)
- **ORM**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/)
- **Validation**: [Pydantic v2](https://docs.pydantic.dev/)
- **Database**: [SQLite](https://www.sqlite.org/) (zero-config, lightweight relational store)
- **ASGI Server**: [Uvicorn](https://www.uvicorn.org/)

### AI & Integrations
- **AI Engine**: [OpenAI API](https://platform.openai.com/) (`gpt-4o-mini` with JSON Object output mode)
- **Client SDK**: Official `openai` Python SDK

---

## 5. Application Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Tier (React + TypeScript)"]
        UI[App Component & Dashboard]
        TaskForm[AddTaskForm / EditTaskForm]
        Filters[Search & TaskFilters]
        Cards[TaskCard Components]
        Modal[AIPlanModal Component]
    end

    subgraph Server ["Application Tier (FastAPI)"]
        API[FastAPI Router Engine]
        TaskRoute[routes/tasks.py - CRUD Handlers]
        AIRoute[routes/ai.py - AI Plan Handler]
        Schemas[schemas.py - Pydantic Models]
    end

    subgraph Data ["Data & External Services Tier"]
        DB[(SQLite Database - tasks.db)]
        ORM[SQLAlchemy ORM Engine]
        OpenAIAPI[OpenAI API - gpt-4o-mini]
    end

    UI --> API
    TaskForm --> TaskRoute
    Filters --> UI
    Cards --> TaskRoute
    Cards --> AIRoute
    Modal --> AIRoute

    TaskRoute --> Schemas
    AIRoute --> Schemas

    TaskRoute --> ORM --> DB
    AIRoute --> ORM
    AIRoute --> OpenAIAPI
```

---

## 6. Project Structure

```
Personal Task Manager/
├── README.md                      # Project documentation
├── .gitignore                     # Git ignore rules for root, backend, frontend
│
├── backend/                       # FastAPI Backend
│   ├── .env.example               # Backend environment variables template
│   ├── database.py                # SQLAlchemy engine, session factory, and get_db dependency
│   ├── main.py                    # FastAPI application entry point, CORS middleware, router registration
│   ├── models.py                  # SQLAlchemy ORM database models (Task table)
│   ├── requirements.txt           # Python package dependencies
│   ├── schemas.py                 # Pydantic schemas for request validation & response serialization
│   └── routes/
│       ├── __init__.py
│       ├── ai.py                  # AI assistant route (/tasks/{id}/ai-plan) & OpenAI client logic
│       └── tasks.py               # REST API endpoints for Task CRUD operations
│
└── frontend/                      # React + TypeScript Frontend
    ├── .env.example               # Frontend environment variables template
    ├── index.html                 # HTML application shell
    ├── package.json               # Frontend dependencies and scripts
    ├── tsconfig.json              # TypeScript root configuration
    ├── vite.config.ts             # Vite dev server configuration & API proxying
    └── src/
        ├── App.css                # App-level styling rules
        ├── App.tsx                # Main container component, state management, filtering logic
        ├── config.ts              # Centralized environment & API configuration
        ├── index.css              # Global design system, typography, components, and themes
        ├── main.tsx               # React DOM entry point
        ├── components/
        │   ├── AddTaskForm.tsx    # Controlled form component to create new tasks
        │   ├── AIPlanModal.tsx    # Accessible modal displaying AI execution plan
        │   ├── DashboardSummary.tsx# Metrics cards (Total, Completed, Active, High Priority)
        │   ├── EditTaskForm.tsx   # Modal/inline form for editing existing tasks
        │   ├── TaskCard.tsx       # Individual task display with status toggling and action triggers
        │   └── TaskFilters.tsx    # Search input and priority/status dropdown filters
        └── types/
            └── index.ts           # TypeScript interfaces for Task, AIPlan, and Filter states
```

---

## 7. Getting Started

### Prerequisites
Make sure you have the following installed on your system:
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Python**: v3.10 or higher
- **Git**: Installed and configured
- **OpenAI API Key**: Required for AI Task Assistant features ([Get an OpenAI API Key](https://platform.openai.com/api-keys))

### Clone the Repository
```bash
git clone https://github.com/your-username/personal-task-manager.git
cd personal-task-manager
```

---

## 8. Environment Variables

> [!CAUTION]
> **Security Warning**: Never commit your `.env` file or expose your OpenAI API key in public repositories. Ensure `.env` is listed in your `.gitignore` before committing code.

### 1. Backend Configuration
Navigate to the `backend/` directory, copy `.env.example` to `.env`, and add your OpenAI API key:

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` in your editor and set your key:
```env
OPENAI_API_KEY=sk-proj-yourActualOpenAIApiKeyHere
```

### 2. Frontend Configuration (Optional)
The frontend connects to `http://localhost:8000` by default. If you need to customize the backend URL:

```bash
cd ../frontend
cp .env.example .env
```

Open `frontend/.env`:
```env
VITE_API_URL=http://localhost:8000
```

---

## 9. Running the Application Locally

### Step 1: Start the Backend Server

```bash
# From the root directory, navigate to backend
cd backend

# Create a virtual environment
python3 -m venv venv

# Activate the virtual environment
# On macOS / Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI development server
uvicorn main:app --reload --port 8000
```

The backend server will be running at:
- **API Root**: [http://localhost:8000](http://localhost:8000)
- **Interactive Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Alternative ReDoc Docs**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

### Step 2: Start the Frontend Client

Open a new terminal window:

```bash
# From the root directory, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

The React frontend will be running at:
- **Web App**: [http://localhost:5173](http://localhost:5173)

---

## 10. API Endpoints

| Method | Endpoint | Description | Request Body | Response |
|---|---|---|---|---|
| `GET` | `/` | API Health Check | None | `{"message": "Task Manager API is running!"}` |
| `GET` | `/tasks/` | Retrieve all tasks (newest first) | None | `List[TaskResponse]` |
| `POST` | `/tasks/` | Create a new task | `TaskCreate` | `TaskResponse` (Status: 201) |
| `PUT` | `/tasks/{task_id}` | Update task content | `TaskUpdate` | `TaskResponse` (Status: 200) |
| `PATCH`| `/tasks/{task_id}` | Toggle completion status | `TaskPatch` | `TaskResponse` (Status: 200) |
| `DELETE`| `/tasks/{task_id}` | Delete a task | None | Status: 204 No Content |
| `POST` | `/tasks/{task_id}/ai-plan` | Generate AI action plan | None | `AIPlanResponse` (Status: 200) |

### Request & Response Schemas

#### Create Task (`POST /tasks/`)
```json
// Request Body
{
  "title": "Prepare quarterly financial presentation",
  "description": "Consolidate Q3 sales figures and build slide deck for stakeholders",
  "priority": "high",
  "due_date": "2026-09-15"
}

// Response Body (201 Created)
{
  "id": 1,
  "title": "Prepare quarterly financial presentation",
  "description": "Consolidate Q3 sales figures and build slide deck for stakeholders",
  "priority": "high",
  "due_date": "2026-09-15",
  "completed": false,
  "created_at": "2026-08-24T15:30:00Z"
}
```

---

## 11. Example AI Task Plan

When generating an action plan via `POST /tasks/1/ai-plan`, the AI returns a structured schema validated by Pydantic:

```json
{
  "objective": "Build and deliver an executive-ready quarterly financial presentation highlighting Q3 revenue and growth metrics.",
  "steps": [
    {
      "step": 1,
      "title": "Export and reconcile Q3 ledger data",
      "description": "Pull raw revenue and expenditure reports from the accounting software and verify totals against banking statements.",
      "estimated_minutes": 45,
      "priority": "High"
    },
    {
      "step": 2,
      "title": "Perform variance analysis",
      "description": "Calculate quarter-over-quarter growth rates and document explanations for any line items deviating by >5%.",
      "estimated_minutes": 60,
      "priority": "High"
    },
    {
      "step": 3,
      "title": "Design presentation slide deck",
      "description": "Populate key charts (MRR growth, customer acquisition costs, runway) into the standard executive slide template.",
      "estimated_minutes": 60,
      "priority": "Medium"
    },
    {
      "step": 4,
      "title": "Conduct peer review rehearsal",
      "description": "Run through the deck with the finance lead to refine talking points and address potential executive questions.",
      "estimated_minutes": 30,
      "priority": "Medium"
    }
  ],
  "prerequisites": [
    "Access to accounting system and Q3 bank statements",
    "Latest corporate slide deck template"
  ],
  "tips": [
    "Keep slides visual; put detailed backup tables in an appendix",
    "Prepare a 2-minute executive summary narrative before diving into specific charts"
  ],
  "completion_checklist": [
    "All figures cross-verified with accounting records",
    "Slide deck reviewed for formatting consistency and typos",
    "Presentation shared with stakeholders ahead of the meeting"
  ]
}
```

---

## 12. Future Improvements

- [ ] **User Authentication & Multi-Tenancy**: Implement JWT-based authentication with bcrypt password hashing to support private user accounts.
- [ ] **PostgreSQL Migration**: Seamless transition from SQLite to managed PostgreSQL in production using SQLAlchemy connection pooling.
- [ ] **Interactive Subtask Conversion**: Add a one-click button in the AI Modal to automatically convert generated steps into nested database subtasks.
- [ ] **Drag-and-Drop Kanban View**: Introduce a board layout with column drag-and-drop transitions (`Todo`, `In Progress`, `Done`).
- [ ] **Automated Test Suite**: Comprehensive testing coverage using **Pytest** + **HTTPX** for backend integration tests and **Vitest** + **React Testing Library** for frontend components.
- [ ] **Recurring Tasks & Reminders**: Native cron-based reminders and email/browser push notifications for approaching deadlines.

---

## 13. Lessons Learned

1. **Structured Outputs over Freeform LLM Text**:
   Prompting language models to return strict JSON formats paired with Pydantic validation guarantees predictable contracts between the backend and UI, eliminating brittle markdown parsing.

2. **Full-Stack Type Synchronization**:
   Mirroring backend Pydantic schemas with TypeScript interfaces minimizes runtime bugs, accelerates feature velocity, and provides instant compiler feedback during refactors.

3. **Optimistic UI vs. Deterministic State Updates**:
   Managing async state transitions cleanly with loading skeletons and targeted error alerts creates a responsive feel while ensuring data integrity.

4. **Decoupled System Architecture**:
   Separating task database operations (`routes/tasks.py`) from AI generation logic (`routes/ai.py`) makes the codebase maintainable, testable, and straightforward to scale.

---

## Author & Contact

Built with precision and care by **[Your Name]**.
- **Portfolio / Website**: [yourportfolio.com](https://yourportfolio.com)
- **LinkedIn**: [linkedin.com/in/yourprofile](https://linkedin.com/in/yourprofile)
- **GitHub**: [@your-username](https://github.com/your-username)
