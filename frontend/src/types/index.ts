// types/index.ts — TypeScript type definitions
// These mirror exactly what the backend sends back, so TypeScript
// will catch any mismatch between the API response and the UI.

export type Priority = "low" | "medium" | "high";

// Filter types include "all" as an extra option for the dropdowns
export type PriorityFilter = "all" | Priority;
export type StatusFilter   = "all" | "active" | "completed";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: Priority;
  due_date: string | null;   // "YYYY-MM-DD"
  completed: boolean;
  created_at: string;        // ISO datetime string from the backend
}

// Shape of the data we send TO the backend when creating a task
export interface TaskCreate {
  title: string;
  description?: string;
  priority: Priority;
  due_date?: string;
}

// Shape of the data we send TO the backend when editing a task
export interface TaskUpdate {
  title: string;
  description?: string;
  priority: Priority;
  due_date?: string;
}

// ── AI Plan types ────────────────────────────────────────────────────────────

export interface AIPlanStep {
  step:              number;
  title:             string;
  description:       string;
  estimated_minutes: number;
  priority:          string;   // "High" | "Medium" | "Low"
}

export interface AIPlan {
  objective:            string;
  steps:                AIPlanStep[];
  prerequisites:        string[];
  tips:                 string[];
  completion_checklist: string[];
}
