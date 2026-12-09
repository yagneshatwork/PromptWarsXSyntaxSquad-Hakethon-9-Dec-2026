import React from "react";
import { formatINR } from "@/lib/format";
import type { GeneratedEventPlan } from "@/lib/types";
import { CheckedBadgeCard } from "./CheckedBadgeCard";

interface BudgetTableProps {
  plan: GeneratedEventPlan;
}

export function BudgetTable({ plan }: BudgetTableProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Budget Breakdown Table */}
      <section
        aria-label="Budget breakdown"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl overflow-hidden"
      >
        <div className="p-gutter-lg pb-gutter-md flex flex-col gap-1">
          <h2 className="font-headline text-title-lg text-on-surface">
            Budget breakdown
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Progress bars show each category&apos;s share of the budget cap.
          </p>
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
              {plan.budgetItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md text-on-surface">
                    {item.category}
                  </td>
                  <td className="px-gutter-lg py-3.5 w-56">
                    <div className="flex flex-col gap-1">
                      <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.barColorClass}`}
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
              ))}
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
                        className="h-full bg-success rounded-full"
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
            {formatINR(plan.headroomAmount)} headroom
          </h3>
          <p className="font-body text-body-md text-on-surface-variant">
            The revised plan uses {plan.utilizationPercent}% of the{" "}
            {formatINR(plan.brief.budget)} cap.
          </p>
          <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-primary rounded-full"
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
