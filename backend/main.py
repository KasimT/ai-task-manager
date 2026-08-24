# main.py — FastAPI app entry point

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routes import tasks, ai

# Create all database tables on startup (safe to run every time — skips existing tables)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Personal Task Manager API")

# Allow React frontends (localhost, LAN/mobile IP, etc.) to talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_origin_regex=r"https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(tasks.router)
app.include_router(ai.router)


@app.get("/")
def root():
    return {"message": "Task Manager API is running!"}
