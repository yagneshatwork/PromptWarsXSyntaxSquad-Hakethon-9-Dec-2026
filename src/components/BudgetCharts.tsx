"use client";

import React from "react";
import { formatINR } from "@/lib/format";
import type { BudgetLineItem } from "@/lib/types";

const HEX_PALETTE = [
  "#551EE7",
  "#0058BF",
  "#6E44FF",
  "#006FEF",
  "#C7323A",
  "#006C4C",
  "#9B4500",
];

interface BudgetChartsProps {
  items: BudgetLineItem[];
  budgetCap: number;
  draftTotal: number;
  revisedTotal: number;
  guests: number;
  hoveredId?: string | null;
  onHoverItem?: (id: string | null) => void;
  compactPrint?: boolean;
}

export function BudgetCharts({
  items,
  budgetCap,
  draftTotal,
  revisedTotal,
  guests,
  hoveredId = null,
  onHoverItem,
  compactPrint = false,
}: BudgetChartsProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const denominator = Math.max(revisedTotal, 1);

  const slices = items.reduce<
    Array<{
      item: BudgetLineItem;
      color: string;
      dashLength: number;
      dashOffset: number;
      pctOfSpend: number;
    }>
  >((acc, item, index) => {
    const previousTotal = acc.reduce((sum, s) => sum + s.dashLength, 0);
    const ratio = item.amount / denominator;
    const dashLength = ratio * circumference;
    acc.push({
      item,
      color: HEX_PALETTE[index % HEX_PALETTE.length],
      dashLength,
      dashOffset: -previousTotal,
      pctOfSpend: Number((ratio * 100).toFixed(1)),
    });
    return acc;
  }, []);

  const activeSlice = hoveredId
    ? slices.find((s) => s.item.id === hoveredId) ?? null
    : null;

  const maxCompare = Math.max(budgetCap, draftTotal, revisedTotal, 1);
  const comparisonRows = [
    {
      label: "Budget cap",
      amount: budgetCap,
      color: "#797488",
      pct: Math.round((budgetCap / maxCompare) * 100),
    },
    {
      label: "Initial draft",
      amount: draftTotal,
      color: draftTotal > budgetCap ? "#BA1A1A" : "#006FEF",
      pct: Math.round((draftTotal / maxCompare) * 100),
    },
    {
      label: "Final plan",
      amount: revisedTotal,
      color: revisedTotal > budgetCap ? "#9B4500" : "#006C4C",
      pct: Math.round((revisedTotal / maxCompare) * 100),
    },
  ];

  const perGuestCost = Math.round(revisedTotal / Math.max(guests, 1));

  return (
    <div
      className={`grid grid-cols-1 ${
        compactPrint ? "md:grid-cols-2 gap-4" : "md:grid-cols-12 gap-gutter-md"
      }`}
    >
      {/* Donut Allocation Chart */}
      <div
        className={`${
          compactPrint ? "" : "md:col-span-7"
        } bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
            Spend Allocation
          </span>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {formatINR(perGuestCost)} / guest
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-gutter-md">
          <div className="relative w-36 h-36 shrink-0">
            <svg
              viewBox="0 0 140 140"
              className="w-full h-full -rotate-90"
              role="img"
              aria-label="Budget allocation donut chart"
            >
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#F2DFD2"
                strokeWidth="16"
              />
              {slices.map((slice) => {
                const isHighlighted =
                  hoveredId === null || hoveredId === slice.item.id;
                return (
                  <circle
                    key={slice.item.id}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={hoveredId === slice.item.id ? "19" : "16"}
                    strokeDasharray={`${Math.max(slice.dashLength - 1.5, 0)} ${circumference}`}
                    strokeDashoffset={slice.dashOffset}
                    opacity={isHighlighted ? 1 : 0.35}
                    className="transition-all duration-state-change cursor-pointer"
                    onMouseEnter={() => onHoverItem?.(slice.item.id)}
                    onMouseLeave={() => onHoverItem?.(null)}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
              <span className="font-mono text-mono-sm text-on-surface-variant">
                {activeSlice ? `${activeSlice.pctOfSpend}%` : "Total"}
              </span>
              <span className="font-headline text-label-lg text-on-surface tabular-nums leading-tight">
                {activeSlice
                  ? formatINR(activeSlice.item.amount)
                  : formatINR(revisedTotal)}
              </span>
            </div>
          </div>

          <ul className="flex-1 w-full flex flex-col gap-1.5">
            {slices.map((slice) => {
              const isSelected = hoveredId === slice.item.id;
              return (
                <li key={slice.item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => onHoverItem?.(slice.item.id)}
                    onMouseLeave={() => onHoverItem?.(null)}
                    onFocus={() => onHoverItem?.(slice.item.id)}
                    onBlur={() => onHoverItem?.(null)}
                    className={`w-full flex items-center justify-between gap-2 px-2 py-1 rounded-sm text-left transition-colors duration-state-change cursor-pointer ${
                      isSelected
                        ? "bg-surface-container"
                        : "hover:bg-surface-container-low"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: slice.color }}
                        aria-hidden="true"
                      />
                      <span className="font-body text-label-md text-on-surface truncate">
                        {slice.item.category}
                      </span>
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
                      {slice.pctOfSpend}%
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Draft vs Final vs Cap Graph */}
      <div
        className={`${
          compactPrint ? "" : "md:col-span-5"
        } bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
            Cap Comparison
          </span>
          {draftTotal > revisedTotal && (
            <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-mono-sm tabular-nums">
              Saved {formatINR(draftTotal - revisedTotal)}
            </span>
          )}
        </div>

        <svg
          viewBox="0 0 260 120"
          className="w-full h-32"
          role="img"
          aria-label="Comparison between budget cap, initial draft, and final plan"
        >
          {comparisonRows.map((row, idx) => {
            const y = idx * 38 + 6;
            const barWidth = Math.max(6, (row.pct / 100) * 240);
            return (
              <g key={row.label} transform={`translate(0, ${y})`}>
                <text
                  x="0"
                  y="11"
                  fill="#484456"
                  fontSize="11"
                  fontFamily="Instrument Sans, sans-serif"
                  fontWeight="600"
                >
                  {row.label}
                </text>
                <text
                  x="256"
                  y="11"
                  textAnchor="end"
                  fill="#231A12"
                  fontSize="11"
                  fontFamily="Spline Sans Mono, monospace"
                  fontWeight="500"
                >
                  {formatINR(row.amount)}
                </text>
                <rect
                  x="0"
                  y="17"
                  width="256"
                  height="10"
                  rx="5"
                  fill="#F2DFD2"
                />
                <rect
                  x="0"
                  y="17"
                  width={barWidth}
                  height="10"
                  rx="5"
                  fill={row.color}
                />
              </g>
            );
          })}
        </svg>

        <p className="font-body text-label-md text-on-surface-variant">
          {revisedTotal <= budgetCap
            ? `${formatINR(budgetCap - revisedTotal)} under your ${formatINR(budgetCap)} cap.`
            : `${formatINR(revisedTotal - budgetCap)} over your ${formatINR(budgetCap)} cap.`}
        </p>
      </div>
    </div>
  );
}
