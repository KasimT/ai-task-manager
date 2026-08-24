// TaskCard.tsx — Displays a single task, with inline editing and AI plan

import { useState } from "react";
import type { Task, TaskUpdate, AIPlan } from "../types";
import { API_BASE_URL } from "../config";
import EditTaskForm from "./EditTaskForm";
import AIPlanModal  from "./AIPlanModal";

interface Props {
  task:     Task;
  onToggle: (id: number, completed: boolean) => Promise<void>;
  onEdit:   (id: number, data: TaskUpdate) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const PRIORITY_BADGE: Record<string, string> = {
  low:    "badge badge-low",
  medium: "badge badge-medium",
  high:   "badge badge-high",
};

const PRIORITY_BORDER: Record<string, string> = {
  low:    "priority-border-low",
  medium: "priority-border-medium",
  high:   "priority-border-high",
};

export default function TaskCard({ task, onToggle, onEdit, onDelete }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [toggling, setToggling]   = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [error, setError]         = useState<string | null>(null);

  // AI plan state
  // null       = modal closed
  // "loading"  = waiting for backend response
  // AIPlan     = plan received, show in modal
  const [aiPlan, setAiPlan]       = useState<AIPlan | "loading" | null>(null);
  const [aiError, setAiError]     = useState<string | null>(null);

  async function handleCheckbox() {
    setError(null);
    setToggling(true);
    try {
      await onToggle(task.id, !task.completed);
    } catch {
      setError("Could not update task. Try again.");
    } finally {
      setToggling(false);
    }
  }

  async function handleSave(data: TaskUpdate) {
    await onEdit(task.id, data);
    setIsEditing(false);
  }

  async function handleDelete() {
    const confirmed = window.confirm(`Delete "${task.title}"? This cannot be undone.`);
    if (!confirmed) return;
    setError(null);
    setDeleting(true);
    try {
      await onDelete(task.id);
    } catch {
      setError("Could not delete task. Try again.");
      setDeleting(false);
    }
  }

  async function handleAIPlan() {
    setAiError(null);
    setAiPlan("loading");

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${task.id}/ai-plan`, {
        method: "POST",
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.detail ?? `Request failed (${response.status})`);
      }

      const plan: AIPlan = await response.json();
      setAiPlan(plan);
    } catch (err) {
      setAiPlan(null);
      setAiError(
        err instanceof Error
          ? err.message
          : "Could not generate AI plan. Try again."
      );
    }
  }

  const cardClasses = [
    "task-card",
    PRIORITY_BORDER[task.priority],
    !isEditing && task.completed ? "is-completed" : "",
  ].filter(Boolean).join(" ");

  return (
    <>
      <li className={cardClasses}>
        {isEditing ? (
          <>
            <p className="editing-label">Editing task</p>
            <EditTaskForm
              task={task}
              onSave={handleSave}
              onCancel={() => { setIsEditing(false); setError(null); }}
            />
          </>
        ) : (
          <>
            {/* Top row: checkbox + title + priority badge */}
            <div className="task-card-top">
              <input
                type="checkbox"
                className="task-checkbox"
                checked={task.completed}
                onChange={handleCheckbox}
                disabled={toggling}
                aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "complete"}`}
              />
              <span className={`task-title${task.completed ? " is-done" : ""}`}>
                {task.title}
              </span>
              <span className={PRIORITY_BADGE[task.priority]}>
                {task.priority}
              </span>
            </div>

            {/* Description */}
            {task.description && (
              <p className="task-description">{task.description}</p>
            )}

            {/* AI error message */}
            {aiError && (
              <div className="alert alert-error" role="alert" style={{ fontSize: "13px" }}>
                ⚠️ {aiError}
              </div>
            )}

            {/* Footer: meta + actions */}
            <div className="task-footer">
              <div className="task-meta">
                {task.due_date ? (
                  <span className="task-due">
                    <span aria-hidden="true">📅</span> {task.due_date}
                  </span>
                ) : (
                  <span className="task-due">No due date</span>
                )}
                <span className={task.completed ? "badge badge-completed" : "badge badge-active"}>
                  {task.completed ? "✓ Completed" : "In progress"}
                </span>
              </div>

              <div className="task-actions">
                {/* AI Plan button */}
                <button
                  className="btn btn-ai"
                  onClick={handleAIPlan}
                  disabled={aiPlan === "loading"}
                  aria-label={`Generate AI plan for "${task.title}"`}
                  aria-busy={aiPlan === "loading"}
                >
                  {aiPlan === "loading" ? "Thinking…" : "✨ AI Plan"}
                </button>

                <button
                  className="btn btn-edit"
                  onClick={() => { setIsEditing(true); setError(null); }}
                  aria-label={`Edit "${task.title}"`}
                >
                  Edit
                </button>

                <button
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={deleting}
                  aria-label={`Delete "${task.title}"`}
                  aria-busy={deleting}
                >
                  {deleting ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>

            {/* Inline card error */}
            {error && (
              <p className="task-inline-error" role="alert">{error}</p>
            )}
          </>
        )}
      </li>

      {/* AI Plan modal — rendered outside the <li> so it overlays the whole page */}
      {aiPlan === "loading" && (
        <div className="modal-overlay" role="status" aria-label="Generating AI plan">
          <div className="modal" style={{ maxWidth: "360px" }}>
            <div className="modal-header">
              <div className="modal-header-left">
                <span className="modal-header-icon">✨</span>
                <p className="modal-title">Generating AI Plan…</p>
              </div>
            </div>
            <div className="ai-loading">
              <div className="ai-spinner" aria-hidden="true" />
              <p>Analysing your task and building a plan.</p>
              <p style={{ fontSize: "12px", color: "var(--gray-400)" }}>
                This usually takes 5–10 seconds.
              </p>
            </div>
          </div>
        </div>
      )}

      {aiPlan !== null && aiPlan !== "loading" && (
        <AIPlanModal
          taskTitle={task.title}
          plan={aiPlan}
          onClose={() => { setAiPlan(null); setAiError(null); }}
        />
      )}
    </>
  );
}
