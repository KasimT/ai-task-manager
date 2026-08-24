// EditTaskForm.tsx — Inline form for editing an existing task

import { useState, type FormEvent } from "react";
import type { Task, TaskUpdate, Priority } from "../types";

interface Props {
  task:     Task;
  onSave:   (data: TaskUpdate) => Promise<void>;
  onCancel: () => void;
}

export default function EditTaskForm({ task, onSave, onCancel }: Props) {
  const [title, setTitle]             = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [priority, setPriority]       = useState<Priority>(task.priority);
  const [dueDate, setDueDate]         = useState(task.due_date ?? "");
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title cannot be empty.");
      return;
    }

    const data: TaskUpdate = {
      title:       title.trim(),
      description: description.trim() || undefined,
      priority,
      due_date:    dueDate || undefined,
    };

    try {
      setSaving(true);
      await onSave(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save changes. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>

      {error && (
        <div className="alert alert-error" role="alert">{error}</div>
      )}

      {/* Title */}
      <div className="form-field">
        <label htmlFor={`edit-title-${task.id}`} className="label">
          Title <span className="label-required" aria-hidden="true">*</span>
        </label>
        <input
          id={`edit-title-${task.id}`}
          type="text"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          aria-required="true"
        />
      </div>

      {/* Description */}
      <div className="form-field">
        <label htmlFor={`edit-desc-${task.id}`} className="label">
          Description <span className="label-optional">(optional)</span>
        </label>
        <textarea
          id={`edit-desc-${task.id}`}
          className="textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      {/* Priority + Due Date */}
      <div className="form-row">
        <div className="form-field">
          <label htmlFor={`edit-priority-${task.id}`} className="label">Priority</label>
          <select
            id={`edit-priority-${task.id}`}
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
          <label htmlFor={`edit-due-${task.id}`} className="label">Due Date</label>
          <input
            id={`edit-due-${task.id}`}
            type="date"
            className="input"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.1rem" }}>
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={saving}
          aria-busy={saving}
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
