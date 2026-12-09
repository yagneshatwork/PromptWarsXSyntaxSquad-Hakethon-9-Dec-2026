import React from "react";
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
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Day-of Schedule */}
      <section
        aria-label="Day-of schedule"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-1 pb-gutter-sm border-b border-outline-variant">
          <h2 className="font-headline text-title-lg text-on-surface">
            Day-of schedule
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {plan.formattedDateLong} · {plan.cityDisplay} · IST
          </p>
        </div>

        <div className="flex flex-col">
          {plan.schedule.map((slot, index) => {
            const isFirst = index === 0;
            const isLast = index === plan.schedule.length - 1;
            const spacingClass = isFirst
              ? "pb-gutter-md border-b border-outline-variant"
              : isLast
                ? "pt-gutter-md"
                : "py-gutter-md border-b border-outline-variant";

            return (
              <div key={slot.id} className={`flex gap-gutter-md ${spacingClass}`}>
                <span className="w-14 shrink-0 font-mono text-mono-md text-primary tabular-nums pt-0.5">
                  {slot.time}
                </span>
                <div className="flex flex-col items-center">
                  <span
                    className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${DOT_COLOR_MAP[slot.accent]}`}
                  />
                  {!isLast && (
                    <div
                      className="w-px flex-1 bg-outline-variant mt-1"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-headline text-title-md text-on-surface">
                    {slot.title}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {slot.description}
                  </p>
                </div>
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
