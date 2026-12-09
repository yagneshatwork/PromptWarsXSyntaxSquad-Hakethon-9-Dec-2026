"use client";

import React, { useState } from "react";
import type { GeneratedEventPlan, PlanTab } from "@/lib/types";
import { CheckedBadgeCard } from "./CheckedBadgeCard";

interface ReviewPanelProps {
  plan: GeneratedEventPlan;
  onJumpToTab?: (tab: PlanTab) => void;
}

type ReviewFilter = "all" | "fixed" | "unresolved";

export function ReviewPanel({ plan, onJumpToTab }: ReviewPanelProps) {
  const [filter, setFilter] = useState<ReviewFilter>("all");

  const filteredFindings = plan.reviewFindings.filter((finding) => {
    if (filter === "fixed") return finding.kind === "fixed";
    if (filter === "unresolved") return finding.kind === "unresolved";
    return true;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Devil's Advocate & Deterministic Review */}
      <section
        aria-label="Devil's Advocate review"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-start justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg text-on-surface">
              Devil&apos;s Advocate review
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {plan.reviewRoundsSummary}
            </p>
          </div>

          {plan.reviewFindings.length > 0 && (
            <div
              role="group"
              aria-label="Filter review findings"
              className="inline-flex items-center bg-surface-container-low border border-outline-variant rounded-full p-0.5"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "fixed", label: "Fixed" },
                  { id: "unresolved", label: "Unresolved" },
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
          )}
        </div>

        {filteredFindings.length === 0 ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex items-start gap-gutter-md">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-success-container text-on-success-container shrink-0 mt-0.5">
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                check
              </span>
            </span>
            <div className="flex-1 flex flex-col gap-1">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-success">
                All Clear
              </span>
              <h3 className="font-headline text-title-md text-on-surface">
                {plan.reviewFindings.length === 0
                  ? "No open issues found"
                  : "No findings in this filter"}
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                {plan.reviewFindings.length === 0
                  ? "Both deterministic checks and Devil's Advocate passed with no warnings."
                  : "Switch filters above to view all fixed or unresolved items."}
              </p>
            </div>
          </div>
        ) : (
          filteredFindings.map((finding) => {
            const isFixed = finding.kind === "fixed";
            const isSeriousUnresolved =
              !isFixed && finding.severity === "high";

            const cardBorderClass = isFixed
              ? "border-outline-variant"
              : isSeriousUnresolved
                ? "border-error"
                : "border-warning";

            const iconBoxClass = isFixed
              ? "bg-success-container text-on-success-container"
              : isSeriousUnresolved
                ? "bg-error-container text-on-error-container"
                : "bg-warning-container text-on-warning-container";

            const labelClass = isFixed
              ? "text-success"
              : isSeriousUnresolved
                ? "text-error"
                : "text-warning";

            const jumpTarget: PlanTab | null =
              finding.section === "schedule" ||
              finding.section === "budget" ||
              finding.section === "checklist"
                ? finding.section
                : null;

            return (
              <div
                key={finding.id}
                className={`bg-surface-container-lowest border rounded-lg p-gutter-md flex items-start gap-gutter-md ${cardBorderClass}`}
              >
                <span
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 mt-0.5 ${iconBoxClass}`}
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    {isFixed
                      ? "check"
                      : isSeriousUnresolved
                        ? "error"
                        : "warning"}
                  </span>
                </span>
                <div className="flex-1 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                    <span
                      className={`font-mono text-mono-sm uppercase tracking-wider ${labelClass}`}
                    >
                      {finding.badge}
                    </span>
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
                      {finding.source === "code" ? "Code check" : "AI review"}
                    </span>
                  </div>
                  <h3 className="font-headline text-title-md text-on-surface">
                    {finding.title}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {finding.description}
                  </p>
                  {onJumpToTab && jumpTarget && (
                    <button
                      type="button"
                      onClick={() => onJumpToTab(jumpTarget)}
                      className="self-start mt-1 inline-flex items-center gap-1 font-body text-label-md text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                    >
                      <span>Open {jumpTarget}</span>
                      <span
                        className="material-symbols-outlined text-body-md"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Right: Plan at a Glance + Checked/Warning Badge */}
      <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
        <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
            Plan at a Glance
          </span>
          <h3 className="font-headline text-headline-md text-on-surface">
            {plan.reviewAtAGlanceTitle}
          </h3>
          <p className="font-body text-body-md text-on-surface-variant">
            {plan.reviewAtAGlanceSummary}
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
