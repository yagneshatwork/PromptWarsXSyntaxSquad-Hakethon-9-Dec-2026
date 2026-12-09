import React from "react";
import type { GeneratedEventPlan } from "@/lib/types";
import { CheckedBadgeCard } from "./CheckedBadgeCard";

interface ReviewPanelProps {
  plan: GeneratedEventPlan;
}

export function ReviewPanel({ plan }: ReviewPanelProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Devil's Advocate & Deterministic Review */}
      <section
        aria-label="Devil's Advocate review"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-1 pb-gutter-sm border-b border-outline-variant">
          <h2 className="font-headline text-title-lg text-on-surface">
            Devil&apos;s Advocate review
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {plan.reviewRoundsSummary}
          </p>
        </div>

        {plan.reviewFindings.length === 0 ? (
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
                No open issues found
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Both deterministic checks and Devil&apos;s Advocate passed with
                no warnings.
              </p>
            </div>
          </div>
        ) : (
          plan.reviewFindings.map((finding) => {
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
