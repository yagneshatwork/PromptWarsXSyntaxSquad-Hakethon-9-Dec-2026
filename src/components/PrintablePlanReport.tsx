"use client";

import React from "react";
import { formatINR } from "@/lib/format";
import type { ChecklistGroup, GeneratedEventPlan } from "@/lib/types";
import { BudgetCharts } from "./BudgetCharts";

interface PrintablePlanReportProps {
  plan: GeneratedEventPlan;
  checklistGroups: ChecklistGroup[];
}

export function PrintablePlanReport({
  plan,
  checklistGroups,
}: PrintablePlanReportProps) {
  const allTasks = checklistGroups.flatMap((g) => g.tasks);
  const completedCount = allTasks.filter((t) => t.completed).length;
  const checklistPct =
    allTasks.length > 0
      ? Math.round((completedCount / allTasks.length) * 100)
      : 0;

  return (
    <article
      aria-label="Full printable event plan report"
      className="flex flex-col gap-6 text-on-surface"
    >
      {/* 1. Report Title & Summary Metrics */}
      <section className="print-avoid-break border border-outline-variant rounded-xl bg-surface-container-low p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline-variant pb-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-primary">
              Agent Trio · Event Plan Report
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface">
              {plan.eventTitle}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {plan.formattedDateLong} · {plan.cityDisplay}, India · Engine:{" "}
              {plan.provider.toUpperCase()}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-body text-label-md ${
              plan.hasSeriousIssues
                ? "bg-warning-container text-on-warning-container"
                : "bg-success-container text-on-success-container"
            }`}
          >
            <span
              className="material-symbols-outlined text-body-md"
              aria-hidden="true"
            >
              {plan.hasSeriousIssues ? "warning" : "check"}
            </span>
            <span>
              {plan.hasSeriousIssues ? "Needs review" : "Plan checked"}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3 flex flex-col gap-0.5">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
              Budget used
            </span>
            <span className="font-headline text-title-lg text-on-surface tabular-nums">
              {formatINR(plan.totalRevisedAmount)}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              of {formatINR(plan.brief.budget)} ({plan.utilizationPercent}%)
            </span>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3 flex flex-col gap-0.5">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
              Headroom
            </span>
            <span className="font-headline text-title-lg text-on-surface tabular-nums">
              {plan.totalRevisedAmount <= plan.brief.budget
                ? formatINR(plan.headroomAmount)
                : `-${formatINR(plan.totalRevisedAmount - plan.brief.budget)}`}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {plan.totalRevisedAmount <= plan.brief.budget
                ? "Remaining"
                : "Over cap"}
            </span>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3 flex flex-col gap-0.5">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
              Guests
            </span>
            <span className="font-headline text-title-lg text-on-surface tabular-nums">
              {plan.brief.guests}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {formatINR(
                Math.round(
                  plan.totalRevisedAmount / Math.max(plan.brief.guests, 1)
                )
              )}{" "}
              / guest
            </span>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3 flex flex-col gap-0.5">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
              Checklist
            </span>
            <span className="font-headline text-title-lg text-on-surface tabular-nums">
              {completedCount} / {allTasks.length}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {checklistPct}% complete
            </span>
          </div>
        </div>
      </section>

      {/* 2. Day-of Schedule Timeline */}
      <section className="print-avoid-break border border-outline-variant rounded-xl bg-surface-container-low p-6 flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-2 border-b border-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              1. Day-of Schedule
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {plan.scheduleAtAGlanceTitle} — {plan.scheduleAtAGlanceSummary}
            </p>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            {plan.schedule.length} sessions
          </span>
        </div>

        <div className="flex flex-col">
          {plan.schedule.map((slot, idx) => {
            const isLast = idx === plan.schedule.length - 1;
            return (
              <div
                key={slot.id}
                className={`flex gap-4 ${
                  isLast ? "pt-2" : "pb-3 border-b border-outline-variant/60 pt-2"
                }`}
              >
                <span className="w-14 shrink-0 font-mono text-mono-md text-primary tabular-nums">
                  {slot.time}
                </span>
                <div className="flex flex-col items-center">
                  <span
                    className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                      slot.accent === "success"
                        ? "bg-success"
                        : slot.accent === "secondary"
                          ? "bg-secondary"
                          : "bg-primary"
                    }`}
                  />
                  {!isLast && (
                    <div className="w-px flex-1 bg-outline-variant mt-1" />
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

      {/* 3. Budget Graphs & Breakdown Table */}
      <section className="print-avoid-break border border-outline-variant rounded-xl bg-surface-container-low p-6 flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-2 border-b border-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              2. Budget Graphs &amp; Breakdown
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Category allocation and draft-to-final cap comparison.
            </p>
          </div>
          <span className="font-mono text-mono-md text-primary tabular-nums">
            {formatINR(plan.totalRevisedAmount)} / {formatINR(plan.brief.budget)}
          </span>
        </div>

        <BudgetCharts
          items={plan.budgetItems}
          budgetCap={plan.brief.budget}
          draftTotal={plan.totalDraftAmount}
          revisedTotal={plan.totalRevisedAmount}
          guests={plan.brief.guests}
          compactPrint
        />

        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container">
                <th className="px-4 py-2.5 font-body text-label-md text-on-surface-variant">
                  Category
                </th>
                <th className="px-4 py-2.5 font-body text-label-md text-on-surface-variant">
                  Share of cap
                </th>
                <th className="px-4 py-2.5 font-body text-label-md text-on-surface-variant text-right">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {plan.budgetItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2.5 font-body text-body-md text-on-surface">
                    {item.category}
                  </td>
                  <td className="px-4 py-2.5 w-48">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 bg-surface-container-highest rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.barColorClass}`}
                          style={{
                            width: `${Math.min(100, item.sharePercent)}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums w-12 text-right">
                        {item.sharePercent}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-mono-md text-on-surface text-right tabular-nums">
                    {formatINR(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-outline-variant bg-surface-container">
                <td className="px-4 py-2.5 font-headline text-title-md text-on-surface">
                  Total
                </td>
                <td className="px-4 py-2.5 font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {plan.utilizationPercent}% of cap
                </td>
                <td className="px-4 py-2.5 font-mono text-title-md text-primary text-right tabular-nums">
                  {formatINR(plan.totalRevisedAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* 4. Preparation Checklist */}
      <section className="print-avoid-break border border-outline-variant rounded-xl bg-surface-container-low p-6 flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-2 border-b border-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              3. Preparation Checklist
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {plan.nextDeadlineHeading} — {plan.nextDeadlineSummary}
            </p>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {completedCount} of {allTasks.length} done ({checklistPct}%)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {checklistGroups.map((group) => (
            <div
              key={group.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3.5 flex flex-col gap-2"
            >
              <span className="font-mono text-mono-sm uppercase tracking-wider text-primary">
                {group.deadlineLabel}
              </span>
              <ul className="flex flex-col gap-1.5">
                {group.tasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-start gap-2 font-body text-body-md text-on-surface"
                  >
                    <span
                      className={`inline-flex items-center justify-center w-4 h-4 rounded-sm border mt-0.5 shrink-0 font-mono text-mono-sm ${
                        task.completed
                          ? "bg-success-container border-success text-on-success-container"
                          : "border-outline bg-surface-container-lowest text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <span
                      className={
                        task.completed
                          ? "line-through text-on-surface-variant"
                          : ""
                      }
                    >
                      {task.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Agent Collaboration Timeline */}
      <section className="print-avoid-break border border-outline-variant rounded-xl bg-surface-container-low p-6 flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-2 border-b border-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              4. Agent Collaboration Timeline
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {plan.reviewRoundsSummary}
            </p>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            {plan.timeline.length} steps
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {plan.timeline.map((item) => (
            <div
              key={item.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3 flex flex-col gap-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-headline text-label-lg text-primary capitalize">
                    {item.agent.replace("-", " ")}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container font-mono text-mono-sm text-on-surface-variant">
                    {item.roundLabel}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {item.timestamp}
                </span>
              </div>
              <p className="font-body text-title-md text-on-surface">
                {item.headline}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                {item.detail}
              </p>
              {item.fixedSummary && item.fixedSummary.length > 0 && (
                <p className="font-body text-label-md text-success">
                  Fixed: {item.fixedSummary.join(" · ")}
                </p>
              )}
              {item.issues && item.issues.length > 0 && (
                <ul className="mt-1 flex flex-col gap-1 border-t border-outline-variant/60 pt-1">
                  {item.issues.map((issue, iIdx) => (
                    <li
                      key={iIdx}
                      className="font-body text-label-md text-on-surface-variant"
                    >
                      <span className="font-mono text-mono-sm uppercase text-warning">
                        [{issue.severity} · {issue.section} · {issue.source}]
                      </span>{" "}
                      {issue.problem}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 6. Devil's Advocate & Deterministic Review */}
      <section className="print-avoid-break border border-outline-variant rounded-xl bg-surface-container-low p-6 flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-2 border-b border-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              5. Review &amp; Risk Summary
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {plan.reviewAtAGlanceTitle} — {plan.reviewAtAGlanceSummary}
            </p>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            {plan.reviewFindings.length} items
          </span>
        </div>

        {plan.reviewFindings.length === 0 ? (
          <p className="font-body text-body-md text-success">
            No open issues found across schedule, budget, or checklist.
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {plan.reviewFindings.map((finding) => (
              <div
                key={finding.id}
                className={`bg-surface-container-lowest border rounded-lg p-3 flex flex-col gap-1 ${
                  finding.kind === "fixed"
                    ? "border-outline-variant"
                    : finding.severity === "high"
                      ? "border-error"
                      : "border-warning"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-mono-sm uppercase tracking-wider ${
                      finding.kind === "fixed"
                        ? "text-success"
                        : finding.severity === "high"
                          ? "text-error"
                          : "text-warning"
                    }`}
                  >
                    {finding.badge}
                  </span>
                  <span className="font-mono text-mono-sm uppercase text-on-surface-variant">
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
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-outline-variant pt-3 flex items-center justify-between font-mono text-mono-sm text-on-surface-variant">
        <span>Agent Trio · AI Event Planner</span>
        <span>Plan → Build → Review</span>
      </footer>
    </article>
  );
}
