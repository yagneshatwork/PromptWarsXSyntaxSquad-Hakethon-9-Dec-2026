"use client";

import React, { useMemo, useState } from "react";
import { formatINR } from "@/lib/format";
import type { GeneratedEventPlan } from "@/lib/types";
import { BudgetCharts } from "./BudgetCharts";
import { CheckedBadgeCard } from "./CheckedBadgeCard";

interface BudgetTableProps {
  plan: GeneratedEventPlan;
}

export function BudgetTable({ plan }: BudgetTableProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [sortByAmount, setSortByAmount] = useState<boolean>(false);

  const displayedItems = useMemo(() => {
    if (!sortByAmount) return plan.budgetItems;
    return [...plan.budgetItems].sort((a, b) => b.amount - a.amount);
  }, [plan.budgetItems, sortByAmount]);

  const perGuest = Math.round(
    plan.totalRevisedAmount / Math.max(plan.brief.guests, 1)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Visual Graphs + Budget Breakdown Table */}
      <section
        aria-label="Budget breakdown"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl overflow-hidden flex flex-col"
      >
        <div className="p-gutter-lg pb-gutter-md flex flex-wrap items-start justify-between gap-gutter-sm">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg text-on-surface">
              Budget breakdown
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Hover a slice or row to inspect category spend and cap share.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSortByAmount((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant font-body text-label-md text-on-surface hover:bg-surface-bright transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              className="material-symbols-outlined text-body-md"
              aria-hidden="true"
            >
              swap_vert
            </span>
            <span>{sortByAmount ? "Original order" : "Sort highest"}</span>
          </button>
        </div>

        {/* Interactive SVG Charts */}
        <div className="px-gutter-lg pb-gutter-md">
          <BudgetCharts
            items={plan.budgetItems}
            budgetCap={plan.brief.budget}
            draftTotal={plan.totalDraftAmount}
            revisedTotal={plan.totalRevisedAmount}
            guests={plan.brief.guests}
            hoveredId={hoveredId}
            onHoverItem={setHoveredId}
          />
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-y border-outline-variant bg-surface-container-low">
                <th
                  scope="col"
                  className="px-gutter-lg py-3 font-body text-label-md text-on-surface-variant"
                >
                  Category
                </th>
                <th
                  scope="col"
                  className="px-gutter-lg py-3 font-body text-label-md text-on-surface-variant"
                >
                  Share of budget cap
                </th>
                <th
                  scope="col"
                  className="px-gutter-lg py-3 font-body text-label-md text-on-surface-variant text-right"
                >
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {displayedItems.map((item) => {
                const isHovered = hoveredId === item.id;
                return (
                  <tr
                    key={item.id}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className={`transition-colors duration-state-change ${
                      isHovered
                        ? "bg-surface-container-lowest"
                        : "hover:bg-surface-container-low/70"
                    }`}
                  >
                    <td className="px-gutter-lg py-3.5 font-body text-body-md text-on-surface font-medium">
                      {item.category}
                    </td>
                    <td className="px-gutter-lg py-3.5 w-56">
                      <div className="flex flex-col gap-1">
                        <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-surface-enter ${item.barColorClass}`}
                            style={{
                              width: `${Math.min(100, item.sharePercent)}%`,
                            }}
                          />
                        </div>
                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          {item.sharePercent}%
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-3.5 font-mono text-mono-md text-on-surface text-right tabular-nums">
                      {formatINR(item.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-outline-variant bg-surface-container-low">
                <td className="px-gutter-lg py-4 font-headline text-title-md text-on-surface">
                  Total
                </td>
                <td className="px-gutter-lg py-4 w-56">
                  <div className="flex flex-col gap-1">
                    <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          plan.totalRevisedAmount <= plan.brief.budget
                            ? "bg-success"
                            : "bg-warning"
                        }`}
                        style={{
                          width: `${Math.min(100, plan.utilizationPercent)}%`,
                        }}
                      />
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {plan.utilizationPercent}%
                    </span>
                  </div>
                </td>
                <td className="px-gutter-lg py-4 font-mono text-title-md text-primary text-right tabular-nums">
                  {formatINR(plan.totalRevisedAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Right: Headroom Card + Checked Badge */}
      <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
        <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
            Plan at a Glance
          </span>
          <h3 className="font-headline text-headline-md text-on-surface tabular-nums">
            {plan.totalRevisedAmount <= plan.brief.budget
              ? `${formatINR(plan.headroomAmount)} headroom`
              : `${formatINR(plan.totalRevisedAmount - plan.brief.budget)} over cap`}
          </h3>
          <p className="font-body text-body-md text-on-surface-variant">
            Uses {plan.utilizationPercent}% of the {formatINR(plan.brief.budget)}{" "}
            cap ({formatINR(perGuest)} per guest).
          </p>
          <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden mt-1">
            <div
              className={`h-full rounded-full transition-all duration-surface-enter ${
                plan.totalRevisedAmount <= plan.brief.budget
                  ? "bg-primary"
                  : "bg-error"
              }`}
              style={{ width: `${Math.min(100, plan.utilizationPercent)}%` }}
            />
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
