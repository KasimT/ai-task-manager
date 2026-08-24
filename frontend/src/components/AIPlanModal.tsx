// AIPlanModal.tsx — Displays the AI-generated task plan in a modal
//
// Props:
//   taskTitle — shown in the modal header so the user knows which task this is for
//   plan      — the structured AI plan from the backend
//   onClose   — called when the user closes the modal

import { useEffect } from "react";
import type { AIPlan } from "../types";

interface Props {
  taskTitle: string;
  plan:      AIPlan;
  onClose:   () => void;
}

// Map priority string to a CSS class for the coloured pill on each step
const STEP_PRIORITY_CLASS: Record<string, string> = {
  High:   "ai-step-priority ai-step-priority-high",
  Medium: "ai-step-priority ai-step-priority-medium",
  Low:    "ai-step-priority ai-step-priority-low",
};

export default function AIPlanModal({ taskTitle, plan, onClose }: Props) {
  // Close the modal when the user presses Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Prevent scrolling the page behind the modal while it is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  // Calculate total estimated time across all steps
  const totalMinutes = plan.steps.reduce((sum, s) => sum + s.estimated_minutes, 0);
  const totalDisplay = totalMinutes >= 60
    ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
    : `${totalMinutes}m`;

  return (
    // Clicking the dark overlay closes the modal
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="AI Task Plan"
    >
      {/* Stop clicks inside the panel from bubbling up to the overlay */}
      <div className="modal" onClick={(e) => e.stopPropagation()}>

        {/* ── Header ── */}
        <div className="modal-header">
          <div className="modal-header-left">
            <span className="modal-header-icon" aria-hidden="true">✨</span>
            <div>
              <p className="modal-title">AI Task Plan</p>
              <p className="modal-task-name" title={taskTitle}>
                {taskTitle.length > 50 ? taskTitle.slice(0, 50) + "…" : taskTitle}
              </p>
            </div>
          </div>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close AI plan"
          >
            ✕
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className="modal-body">

          {/* Objective */}
          <div>
            <p className="ai-section-title">Objective</p>
            <div className="ai-objective">{plan.objective}</div>
          </div>

          {/* Steps */}
          <div>
            <p className="ai-section-title">
              Action Steps &nbsp;·&nbsp; Est. total: {totalDisplay}
            </p>
            <ol className="ai-steps" aria-label="Action steps">
              {plan.steps.map((step) => (
                <li key={step.step} className="ai-step">
                  <span className="ai-step-number" aria-hidden="true">
                    {step.step}
                  </span>
                  <div className="ai-step-body">
                    <div className="ai-step-header">
                      <span className="ai-step-title">{step.title}</span>
                      <div className="ai-step-meta">
                        <span className="ai-step-time">
                          ⏱ {step.estimated_minutes}m
                        </span>
                        <span
                          className={
                            STEP_PRIORITY_CLASS[step.priority] ??
                            "ai-step-priority ai-step-priority-medium"
                          }
                        >
                          {step.priority}
                        </span>
                      </div>
                    </div>
                    <p className="ai-step-desc">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Prerequisites */}
          {plan.prerequisites.length > 0 && (
            <div>
              <p className="ai-section-title">Prerequisites</p>
              <ul className="ai-plain-list">
                {plan.prerequisites.map((item, i) => (
                  <li key={i}>
                    <span className="ai-list-bullet" aria-hidden="true">⚠️</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Efficiency tips */}
          {plan.tips.length > 0 && (
            <div>
              <p className="ai-section-title">Efficiency Tips</p>
              <ul className="ai-plain-list">
                {plan.tips.map((tip, i) => (
                  <li key={i}>
                    <span className="ai-list-bullet" aria-hidden="true">💡</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Completion checklist */}
          {plan.completion_checklist.length > 0 && (
            <div>
              <p className="ai-section-title">Completion Checklist</p>
              <ul className="ai-plain-list">
                {plan.completion_checklist.map((item, i) => (
                  <li key={i}>
                    <span className="ai-list-bullet" aria-hidden="true">☐</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
