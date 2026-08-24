// AddTaskForm.tsx — Form for creating a new task

import { useState, type FormEvent } from "react";
import type { Task, TaskCreate, Priority } from "../types";
import { API_BASE_URL } from "../config";

interface Props {
  onTaskAdded: (task: Task) => void;
}

export default function AddTaskForm({ onTaskAdded }: Props) {
  const [title, setTitle]             = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority]       = useState<Priority>("medium");
  const [dueDate, setDueDate]         = useState("");
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    const payload: TaskCreate = {
      title:       title.trim(),
      description: description.trim() || undefined,
      priority,
      due_date:    dueDate || undefined,
    };

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/tasks/`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!response.ok) {
        const data    = await response.json().catch(() => null);
        const message = data?.detail?.[0]?.msg ?? data?.detail ?? `Request failed (${response.status})`;
        throw new Error(String(message));
      }

      const newTask: Task = await response.json();
      onTaskAdded(newTask);
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ marginBottom: "1.75rem" }}>
      <form onSubmit={handleSubmit} noValidate>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1.1rem", color: "var(--gray-800)" }}>
          Add a Task
        </h2>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        {/* Title */}
        <div className="form-field" style={{ marginBottom: "0.9rem" }}>
          <label htmlFor="add-title" className="label">
            Title <span className="label-required" aria-hidden="true">*</span>
          </label>
          <input
            id="add-title"
            type="text"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            autoFocus
            aria-required="true"
          />
        </div>

        {/* Description */}
        <div className="form-field" style={{ marginBottom: "0.9rem" }}>
          <label htmlFor="add-description" className="label">
            Description <span className="label-optional">(optional)</span>
          </label>
          <textarea
            id="add-description"
            className="textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add more details..."
            rows={3}
          />
        </div>

        {/* Priority + Due Date */}
        <div className="form-row" style={{ marginBottom: "1.1rem" }}>
          <div className="form-field">
            <label htmlFor="add-priority" className="label">Priority</label>
            <select
              id="add-priority"
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="add-due-date" className="label">Due Date</label>
            <input
              id="add-due-date"
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? "Adding…" : "Add Task"}
        </button>
      </form>
    </div>
  );
}
