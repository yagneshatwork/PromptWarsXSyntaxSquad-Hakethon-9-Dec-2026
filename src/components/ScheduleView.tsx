"use client";

import React, { useState } from "react";
import type { GeneratedEventPlan, ScheduleSlot } from "@/lib/types";
import { CheckedBadgeCard } from "./CheckedBadgeCard";

interface ScheduleViewProps {
  plan: GeneratedEventPlan;
}

const DOT_COLOR_MAP: Record<ScheduleSlot["accent"], string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
};

export function ScheduleView({ plan }: ScheduleViewProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
    plan.schedule[0]?.id ?? null
  );

  const firstTime = plan.schedule[0]?.time;
  const lastTime = plan.schedule[plan.schedule.length - 1]?.time;
  const activeSlot =
    plan.schedule.find((s) => s.id === selectedSlotId) ?? plan.schedule[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Interactive Day-of Schedule */}
      <section
        aria-label="Day-of schedule"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-start justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg text-on-surface">
              Day-of schedule
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {plan.formattedDateLong} · {plan.cityDisplay} · IST
            </p>
          </div>
          {firstTime && lastTime && (
            <span className="px-3 py-1 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums">
              {firstTime} – {lastTime}
            </span>
          )}
        </div>

        <div className="flex flex-col">
          {plan.schedule.map((slot, index) => {
            const isFirst = index === 0;
            const isLast = index === plan.schedule.length - 1;
            const isSelected = slot.id === selectedSlotId;
            const spacingClass = isFirst
              ? "pb-gutter-md border-b border-outline-variant"
              : isLast
                ? "pt-gutter-md"
                : "py-gutter-md border-b border-outline-variant";

            return (
              <div key={slot.id} className={`flex gap-gutter-md ${spacingClass}`}>
                <span className="w-14 shrink-0 font-mono text-mono-md text-primary tabular-nums pt-2">
                  {slot.time}
                </span>
                <div className="flex flex-col items-center">
                  <span
                    className={`w-3 h-3 rounded-full mt-2.5 shrink-0 transition-transform duration-state-change ${
                      DOT_COLOR_MAP[slot.accent]
                    } ${isSelected ? "scale-125 ring-4 ring-primary/15" : ""}`}
                  />
                  {!isLast && (
                    <div
                      className="w-px flex-1 bg-outline-variant mt-1"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSlotId(slot.id)}
                  aria-pressed={isSelected}
                  className={`flex-1 text-left rounded-lg px-3 py-2 -mx-2 transition-all duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? "bg-surface-container-lowest border border-outline-variant"
                      : "border border-transparent hover:bg-surface-container-low"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-headline text-title-md text-on-surface">
                      {slot.title}
                    </h3>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      #{index + 1}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant mt-0.5">
                    {slot.description}
                  </p>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right: Plan at a Glance + Checked Badge */}
      <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
        <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
            Plan at a Glance
          </span>
          <h3 className="font-headline text-headline-md text-on-surface">
            {plan.scheduleAtAGlanceTitle}
          </h3>
          <p className="font-body text-body-md text-on-surface-variant">
            {plan.scheduleAtAGlanceSummary}
          </p>
          {activeSlot && (
            <div className="mt-1 bg-surface-container-lowest border border-outline-variant rounded-lg p-3 flex flex-col gap-0.5">
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                Selected · {activeSlot.time}
              </span>
              <span className="font-headline text-label-lg text-on-surface">
                {activeSlot.title}
              </span>
            </div>
          )}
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
