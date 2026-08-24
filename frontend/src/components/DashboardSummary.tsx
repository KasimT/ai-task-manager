// DashboardSummary.tsx — Four summary cards

import type { Task } from "../types";

interface Props { tasks: Task[] }

export default function DashboardSummary({ tasks }: Props) {
  const total        = tasks.length;
  const completed    = tasks.filter((t) =>  t.completed).length;
  const active       = tasks.filter((t) => !t.completed).length;
  const highPriority = tasks.filter((t) => !t.completed && t.priority === "high").length;

  const cards = [
    { label: "Total Tasks",   value: total,        theme: "dash-blue",  icon: "📋" },
    { label: "Completed",     value: completed,     theme: "dash-green", icon: "✓"  },
    { label: "Active",        value: active,        theme: "dash-amber", icon: "⏳" },
    { label: "High Priority", value: highPriority,  theme: "dash-red",   icon: "🔴" },
  ];

  return (
    <div className="dashboard-grid">
      {cards.map((card) => (
        <div key={card.label} className={`dash-card ${card.theme}`}>
          <div className="dash-card-top">
            <span className="dash-card-icon" aria-hidden="true">{card.icon}</span>
            <span className="dash-card-label">{card.label}</span>
          </div>
          <span
            className="dash-card-value"
            aria-label={`${card.label}: ${card.value}`}
          >
            {card.value}
          </span>
        </div>
      ))}
    </div>
  );
}
