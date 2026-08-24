// TaskFilters.tsx — Search box, priority filter, status filter, clear button

import type { PriorityFilter, StatusFilter } from "../types";

interface Props {
  search:           string;
  priorityFilter:   PriorityFilter;
  statusFilter:     StatusFilter;
  onSearchChange:   (value: string) => void;
  onPriorityChange: (value: PriorityFilter) => void;
  onStatusChange:   (value: StatusFilter) => void;
  onClear:          () => void;
  isActive:         boolean;
}

export default function TaskFilters({
  search, priorityFilter, statusFilter,
  onSearchChange, onPriorityChange, onStatusChange,
  onClear, isActive,
}: Props) {
  return (
    <div className="filters-wrapper">

      {/* Search */}
      <div className="search-wrapper">
        <span className="search-icon" aria-hidden="true">🔍</span>
        <input
          type="search"
          className="search-input"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title or description…"
          aria-label="Search tasks"
        />
      </div>

      {/* Dropdowns row */}
      <div className="filters-row">

        <div className="filter-group">
          <label htmlFor="priority-filter" className="filter-label">Priority</label>
          <select
            id="priority-filter"
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value as PriorityFilter)}
          >
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="status-filter" className="filter-label">Status</label>
          <select
            id="status-filter"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {isActive && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={onClear}
            aria-label="Clear all filters"
            style={{ alignSelf: "flex-end" }}
          >
            ✕ Clear
          </button>
        )}
      </div>
    </div>
  );
}
