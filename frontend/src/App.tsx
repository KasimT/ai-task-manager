// App.tsx — Root component

import { useState, useEffect } from "react";
import type { Task, TaskUpdate, PriorityFilter, StatusFilter } from "./types";
import AddTaskForm      from "./components/AddTaskForm";
import TaskCard         from "./components/TaskCard";
import TaskFilters      from "./components/TaskFilters";
import DashboardSummary from "./components/DashboardSummary";
import { API_BASE_URL } from "./config";

export default function App() {
  const [tasks, setTasks]     = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const [search,         setSearch]         = useState("");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [statusFilter,   setStatusFilter]   = useState<StatusFilter>("all");

  useEffect(() => { fetchTasks(); }, []);

  async function fetchTasks() {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/tasks/`);
      if (!response.ok) throw new Error(`Could not load tasks (${response.status})`);
      const data: Task[] = await response.json();
      setTasks(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the server. Is the backend running?"
      );
    } finally {
      setLoading(false);
    }
  }

  // ── Filter logic (no API calls) ─────────────────────────
  const filteredTasks = tasks.filter((task) => {
    if (search.trim() !== "") {
      const query = search.trim().toLowerCase();
      const inTitle = task.title.toLowerCase().includes(query);
      const inDesc  = task.description?.toLowerCase().includes(query) ?? false;
      if (!inTitle && !inDesc) return false;
    }
    if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
    if (statusFilter === "active"    &&  task.completed) return false;
    if (statusFilter === "completed" && !task.completed) return false;
    return true;
  });

  const filtersActive =
    search.trim() !== "" || priorityFilter !== "all" || statusFilter !== "all";

  function clearFilters() {
    setSearch("");
    setPriorityFilter("all");
    setStatusFilter("all");
  }

  // ── Mutation handlers ────────────────────────────────────
  function handleTaskAdded(newTask: Task) {
    setTasks((prev) => [newTask, ...prev]);
  }

  async function handleToggle(id: number, completed: boolean) {
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    if (!res.ok) throw new Error(`Could not update task (${res.status})`);
    const updated: Task = await res.json();
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleEdit(id: number, data: TaskUpdate) {
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      const msg  = body?.detail?.[0]?.msg ?? body?.detail ?? `Could not save task (${res.status})`;
      throw new Error(String(msg));
    }
    const updated: Task = await res.json();
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleDelete(id: number) {
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Could not delete task (${res.status})`);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  // ── Render helpers ───────────────────────────────────────
  function renderTaskList() {
    if (loading) return <LoadingSkeleton />;

    if (error) {
      return (
        <div className="alert alert-error" role="alert">
          <span>⚠️ {error}</span>
          <button className="alert-retry" onClick={fetchTasks}>Retry</button>
        </div>
      );
    }

    if (tasks.length === 0) {
      return (
        <div className="empty-state">
          <span className="empty-state-icon">📝</span>
          <p className="empty-state-title">No tasks yet</p>
          <p className="empty-state-body">
            Add your first task using the form above and it will appear here.
          </p>
        </div>
      );
    }

    if (filteredTasks.length === 0) {
      return (
        <div className="empty-state">
          <span className="empty-state-icon">🔍</span>
          <p className="empty-state-title">No tasks found</p>
          <p className="empty-state-body">
            No tasks match your current filters. Try adjusting your search or clearing the filters.
          </p>
          <button className="btn btn-secondary btn-sm" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      );
    }

    return (
      <ul className="task-list">
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggle={handleToggle}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    );
  }

  function buildHeading() {
    if (loading || error || tasks.length === 0) return "Tasks";
    if (filtersActive) return `Tasks (${filteredTasks.length} of ${tasks.length})`;
    return `Tasks (${tasks.length})`;
  }

  return (
    <div className="page">
      {/* Page header */}
      <header className="page-header">
        <div className="page-header-icon" aria-hidden="true">✓</div>
        <div>
          <h1 className="page-title">Personal Task Manager</h1>
          <p className="page-subtitle">Stay organised, get things done</p>
        </div>
      </header>

      {/* Dashboard — shown once tasks have loaded */}
      {!loading && !error && (
        <DashboardSummary tasks={tasks} />
      )}

      {/* Add task form */}
      <AddTaskForm onTaskAdded={handleTaskAdded} />

      {/* Task list section */}
      <section aria-label="Task list">
        <h2 className="section-heading">{buildHeading()}</h2>

        {!loading && !error && tasks.length > 0 && (
          <TaskFilters
            search={search}
            priorityFilter={priorityFilter}
            statusFilter={statusFilter}
            onSearchChange={setSearch}
            onPriorityChange={setPriorityFilter}
            onStatusChange={setStatusFilter}
            onClear={clearFilters}
            isActive={filtersActive}
          />
        )}

        {renderTaskList()}
      </section>
    </div>
  );
}

// Three shimmer skeleton cards shown while tasks are loading
function LoadingSkeleton() {
  return (
    <div className="skeleton-list" aria-label="Loading tasks" aria-busy="true">
      {[1, 2, 3].map((n) => (
        <div key={n} className="skeleton-card">
          <div className="skeleton-line" style={{ width: "60%" }} />
          <div className="skeleton-line" style={{ width: "90%" }} />
          <div className="skeleton-line" style={{ width: "40%" }} />
        </div>
      ))}
    </div>
  );
}
