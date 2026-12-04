"use client";

import { useState } from "react";
import { Calendar as CalendarIcon, CheckSquare, Plus, Trash2 } from "lucide-react";
import { Button, StatusBadge } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import type { CalendarEvent } from "@/lib/contracts/apps-data";

export function CalendarTasksApp() {
  const events = useWorkspaceDataStore((s) => s.events);
  const tasks = useWorkspaceDataStore((s) => s.tasks);
  const addEvent = useWorkspaceDataStore((s) => s.addEvent);
  const deleteEvent = useWorkspaceDataStore((s) => s.deleteEvent);
  const addTask = useWorkspaceDataStore((s) => s.addTask);
  const toggleTask = useWorkspaceDataStore((s) => s.toggleTask);
  const deleteTask = useWorkspaceDataStore((s) => s.deleteTask);

  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month");
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [evtTitle, setEvtTitle] = useState("");
  const [evtStart, setEvtStart] = useState("11:00");
  const [evtEnd, setEvtEnd] = useState("12:00");
  const [evtCategory, setEvtCategory] = useState<CalendarEvent["category"]>("Engineering");
  const [taskInput, setTaskInput] = useState("");

  const activeMonthDate = new Date(`${selectedDate}T00:00:00`);
  const year = activeMonthDate.getFullYear();
  const month = activeMonthDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();

  const dayEvents = events
    .filter((e) => e.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim()) return;
    addEvent({
      title: evtTitle.trim(),
      date: selectedDate,
      startTime: evtStart,
      endTime: evtEnd,
      category: evtCategory,
    });
    setEvtTitle("");
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    addTask({
      title: taskInput.trim(),
      dueDate: selectedDate,
      completed: false,
      priority: "medium",
      reminderEnabled: true,
    });
    setTaskInput("");
  };

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] lg:flex-row">
      {/* Main Calendar Stage */}
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-[var(--tsos-accent)]" />
            <h2 className="text-base font-semibold">
              {activeMonthDate.toLocaleDateString([], { month: "long", year: "numeric" })}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {(["month", "week", "day"] as const).map((m) => (
              <Button
                key={m}
                size="sm"
                variant={viewMode === m ? "primary" : "secondary"}
                onClick={() => setViewMode(m)}
                className="capitalize"
              >
                {m}
              </Button>
            ))}
          </div>
        </div>

        {viewMode === "month" && (
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1 font-semibold text-[var(--tsos-text-secondary)]">
                {d}
              </div>
            ))}
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`pad-${i}`} className="h-16 rounded-lg bg-transparent" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
              const count = events.filter((e) => e.date === iso).length;
              const isSelected = iso === selectedDate;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`flex h-16 flex-col items-start justify-between rounded-xl border p-2 text-left transition-colors ${
                    isSelected
                      ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/15"
                      : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]/60 hover:border-[var(--tsos-border-strong)]"
                  }`}
                >
                  <span className="text-xs font-semibold">{dayNum}</span>
                  {count > 0 && (
                    <span className="rounded-full bg-[var(--tsos-accent)]/20 px-1.5 py-0.5 text-[10px] font-medium text-[var(--tsos-accent)]">
                      {count} evt
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {viewMode !== "month" && (
          <div className="flex-1 space-y-2 overflow-y-auto rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]/60 p-4">
            <p className="text-xs font-semibold text-[var(--tsos-text-secondary)]">
              {viewMode === "day" ? `Day Schedule — ${selectedDate}` : `Upcoming Week Around ${selectedDate}`}
            </p>
            {(viewMode === "day" ? dayEvents : events).map((evt) => (
              <div
                key={evt.id}
                className="flex items-center justify-between rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface)] p-3 text-xs"
              >
                <div>
                  <p className="font-semibold">{evt.title}</p>
                  <p className="text-[var(--tsos-text-secondary)]">
                    {evt.date} · {evt.startTime}–{evt.endTime} · {evt.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteEvent(evt.id)}
                  aria-label={`Delete ${evt.title}`}
                  className="text-[var(--tsos-status-error)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Quick Event Composer */}
        <form
          onSubmit={handleAddEvent}
          className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3"
        >
          <input
            type="text"
            value={evtTitle}
            onChange={(e) => setEvtTitle(e.target.value)}
            placeholder={`Add event on ${selectedDate}...`}
            className="min-w-[160px] flex-1 rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2.5 py-1.5 text-xs"
          />
          <input
            type="time"
            value={evtStart}
            onChange={(e) => setEvtStart(e.target.value)}
            aria-label="Start time"
            className="rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2 py-1.5 text-xs"
          />
          <input
            type="time"
            value={evtEnd}
            onChange={(e) => setEvtEnd(e.target.value)}
            aria-label="End time"
            className="rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2 py-1.5 text-xs"
          />
          <select
            aria-label="Event category"
            value={evtCategory}
            onChange={(e) => setEvtCategory(e.target.value as CalendarEvent["category"])}
            className="rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2 py-1.5 text-xs"
          >
            <option value="Engineering">Engineering</option>
            <option value="Meeting">Meeting</option>
            <option value="Focus">Focus</option>
            <option value="Personal">Personal</option>
          </select>
          <Button type="submit" size="sm" variant="primary">
            <Plus className="h-3.5 w-3.5" />
            Add Event
          </Button>
        </form>
      </div>

      {/* Right Sidebar: Tasks, Reminders & Google Calendar Boundary */}
      <aside className="flex w-full shrink-0 flex-col gap-4 border-t border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-4 lg:w-72 lg:border-l lg:border-t-0">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
              <CheckSquare className="h-3.5 w-3.5" />
              Tasks & Reminders
            </h3>
          </div>

          <form onSubmit={handleAddTask} className="mb-3 flex gap-1.5">
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="New task..."
              className="min-w-0 flex-1 rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2.5 py-1.5 text-xs"
            />
            <Button type="submit" size="sm" variant="secondary" aria-label="Add task">
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </form>

          <ul className="max-h-56 space-y-2 overflow-y-auto">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-start justify-between gap-2 rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-2.5 text-xs"
              >
                <label className="flex cursor-pointer items-start gap-2">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="mt-0.5 accent-[var(--tsos-accent)]"
                  />
                  <span className={task.completed ? "line-through opacity-55" : ""}>
                    {task.title}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${task.title}`}
                  className="text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-status-error)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">Google Calendar</span>
            <StatusBadge tone="warn" label="Not Configured" />
          </div>
          <p className="mt-1.5 text-[11px] text-[var(--tsos-text-secondary)]">
            Two-way Google Calendar sync connects in Phase 3 via OAuth consent. Local events and
            reminders persist safely in your browser.
          </p>
        </div>
      </aside>
    </div>
  );
}
