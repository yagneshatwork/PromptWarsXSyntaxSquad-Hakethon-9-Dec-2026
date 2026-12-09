"use client";

import React, { useState } from "react";
import type { ChecklistGroup, GeneratedEventPlan } from "@/lib/types";
import { CheckedBadgeCard } from "./CheckedBadgeCard";

interface ChecklistProps {
  plan: GeneratedEventPlan;
  groups: ChecklistGroup[];
  onToggleTask: (taskId: string) => void;
  onAddTask?: (groupId: string, label: string) => void;
}

type ChecklistFilter = "all" | "remaining" | "done";

export function Checklist({
  plan,
  groups,
  onToggleTask,
  onAddTask,
}: ChecklistProps) {
  const [filter, setFilter] = useState<ChecklistFilter>("all");
  const [addingGroupId, setAddingGroupId] = useState<string | null>(null);
  const [newTaskLabel, setNewTaskLabel] = useState<string>("");

  const allTasks = groups.flatMap((g) => g.tasks);
  const completedCount = allTasks.filter((t) => t.completed).length;
  const progressPct =
    allTasks.length > 0
      ? Math.round((completedCount / allTasks.length) * 100)
      : 0;

  const handleAddSubmit = (e: React.FormEvent, groupId: string) => {
    e.preventDefault();
    const trimmed = newTaskLabel.trim();
    if (!trimmed || !onAddTask) return;
    onAddTask(groupId, trimmed.slice(0, 120));
    setNewTaskLabel("");
    setAddingGroupId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Event Checklist */}
      <section
        aria-label="Event checklist"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-title-lg text-on-surface">
                Event checklist
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {completedCount} of {allTasks.length} complete · {progressPct}%
                done
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter checklist tasks"
              className="inline-flex items-center bg-surface-container-low border border-outline-variant rounded-full p-0.5"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "remaining", label: "Remaining" },
                  { id: "done", label: "Done" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={filter === opt.id}
                  onClick={() => setFilter(opt.id)}
                  className={`px-3 py-1 rounded-full font-body text-label-md transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    filter === opt.id
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div
              className="h-full bg-success rounded-full transition-all duration-surface-enter"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {groups.map((group, index) => {
          const visibleTasks = group.tasks.filter((task) => {
            if (filter === "remaining") return !task.completed;
            if (filter === "done") return task.completed;
            return true;
          });

          return (
            <div
              key={group.id}
              className={`flex flex-col gap-gutter-xs ${
                index > 0 ? "pt-gutter-xs border-t border-outline-variant" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
                  {group.deadlineLabel}
                </span>
                {onAddTask && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingGroupId(
                        addingGroupId === group.id ? null : group.id
                      );
                      setNewTaskLabel("");
                    }}
                    className="inline-flex items-center gap-1 font-body text-label-md text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      add
                    </span>
                    <span>Add task</span>
                  </button>
                )}
              </div>

              {visibleTasks.length === 0 ? (
                <p className="font-body text-label-md text-on-surface-variant py-2">
                  No tasks in this view.
                </p>
              ) : (
                visibleTasks.map((task) => (
                  <label
                    key={task.id}
                    className="flex items-center gap-gutter-sm py-2 px-2 -mx-2 min-h-[44px] rounded-md hover:bg-surface-container-low transition-colors duration-state-change cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="w-4 h-4 rounded-sm bg-surface-container-lowest border border-outline accent-primary focus:ring-2 focus:ring-primary cursor-pointer"
                    />
                    <span
                      className={`font-body text-body-md transition-colors duration-state-change ${
                        task.completed
                          ? "text-on-surface-variant line-through"
                          : "text-on-surface"
                      }`}
                    >
                      {task.label}
                    </span>
                  </label>
                ))
              )}

              {addingGroupId === group.id && onAddTask && (
                <form
                  onSubmit={(e) => handleAddSubmit(e, group.id)}
                  className="flex items-center gap-gutter-sm pt-1"
                >
                  <input
                    type="text"
                    value={newTaskLabel}
                    onChange={(e) => setNewTaskLabel(e.target.value)}
                    placeholder="Add a custom preparation task..."
                    maxLength={120}
                    autoFocus
                    className="flex-1 bg-surface-container-lowest text-on-surface placeholder-outline border border-outline-variant rounded-md px-3 py-2 font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="submit"
                    className="bg-primary text-on-primary px-4 py-2 rounded-full font-body text-label-md hover:bg-primary-container cursor-pointer transition-colors duration-state-change"
                  >
                    Save
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </section>

      {/* Right: Next Deadline + Checked Badge */}
      <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
        <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
            Plan at a Glance
          </span>
          <h3 className="font-headline text-headline-md text-on-surface">
            {plan.nextDeadlineHeading}
          </h3>
          <p className="font-body text-body-md text-on-surface-variant">
            {plan.nextDeadlineSummary}
          </p>
          <div className="inline-flex items-center gap-1.5 text-primary font-body text-label-md pt-1">
            <span
              className="material-symbols-outlined text-body-md"
              aria-hidden="true"
            >
              location_on
            </span>
            <span>{plan.cityDisplay}, India</span>
          </div>
        </div>

        <CheckedBadgeCard
          note={plan.checkedBannerNote}
          hasSeriousIssues={plan.hasSeriousIssues}
        />
      </aside>
    </div>
  );
}
