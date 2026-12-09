"use client";

import React from "react";
import type { ChecklistGroup, GeneratedEventPlan } from "@/lib/types";
import { CheckedBadgeCard } from "./CheckedBadgeCard";

interface ChecklistProps {
  plan: GeneratedEventPlan;
  groups: ChecklistGroup[];
  onToggleTask: (taskId: string) => void;
}

export function Checklist({ plan, groups, onToggleTask }: ChecklistProps) {
  const allTasks = groups.flatMap((g) => g.tasks);
  const completedCount = allTasks.filter((t) => t.completed).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Event Checklist */}
      <section
        aria-label="Event checklist"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-1 pb-gutter-sm border-b border-outline-variant">
          <h2 className="font-headline text-title-lg text-on-surface">
            Event checklist
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {completedCount} of {allTasks.length} complete · Tasks are grouped
            by deadline.
          </p>
        </div>

        {groups.map((group, index) => (
          <div
            key={group.id}
            className={`flex flex-col gap-gutter-xs ${
              index > 0 ? "pt-gutter-xs border-t border-outline-variant" : ""
            }`}
          >
            <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
              {group.deadlineLabel}
            </span>
            {group.tasks.map((task) => (
              <label
                key={task.id}
                className="flex items-center gap-gutter-sm py-2 min-h-[44px] cursor-pointer"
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
            ))}
          </div>
        ))}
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
