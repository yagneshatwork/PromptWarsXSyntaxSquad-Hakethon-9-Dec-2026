import React from "react";
import type { AppStep } from "@/lib/types";

interface PlannerShellProps {
  currentStep: AppStep;
  planHasSeriousIssues?: boolean;
  onStepSelect?: (step: AppStep) => void;
  children: React.ReactNode;
}

const STEP_CONFIG: Array<{ id: AppStep; num: string; label: string }> = [
  { id: "brief", num: "01", label: "Event brief" },
  { id: "working", num: "02", label: "Agents working" },
  { id: "plan", num: "03", label: "Final plan" },
];

const STEP_ORDER: Record<AppStep, number> = {
  brief: 0,
  working: 1,
  plan: 2,
};

export function PlannerShell({
  currentStep,
  planHasSeriousIssues = false,
  onStepSelect,
  children,
}: PlannerShellProps) {
  const activeIdx = STEP_ORDER[currentStep];

  const statusPill =
    currentStep === "plan"
      ? planHasSeriousIssues
        ? {
            containerClass: "bg-warning-container text-on-warning-container",
            dotClass: "bg-warning",
            label: "Needs review",
          }
        : {
            containerClass: "bg-success-container text-on-success-container",
            dotClass: "bg-success",
            label: "Plan checked",
          }
      : currentStep === "working"
        ? {
            containerClass:
              "bg-surface-container border border-outline-variant text-on-surface",
            dotClass: "bg-secondary",
            label: "Agents working",
          }
        : {
            containerClass:
              "bg-surface-container border border-outline-variant text-on-surface",
            dotClass: "bg-primary",
            label: "Planner workspace",
          };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* App Header */}
      <header className="border-b border-outline-variant bg-surface-container-low no-print">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary text-on-primary shrink-0"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-title-lg">
                change_history
              </span>
            </span>
            <span className="font-headline text-title-lg text-on-surface">
              Agent Trio
            </span>
          </div>

          <div className="flex items-center gap-gutter-md">
            <span className="hidden sm:inline font-mono text-mono-sm tracking-wider uppercase text-on-surface-variant">
              AI Event Planner
            </span>
            <span
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-body text-label-md ${statusPill.containerClass}`}
            >
              <span
                className={`w-2 h-2 rounded-full ${statusPill.dotClass}`}
                aria-hidden="true"
              />
              <span>{statusPill.label}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Stepper Bar */}
        <nav
          aria-label="Planning steps"
          className="flex flex-wrap items-center gap-gutter-sm no-print"
        >
          {STEP_CONFIG.map((step, idx) => {
            const isCompleted = idx < activeIdx;
            const isActive = idx === activeIdx;
            const canNavigate = Boolean(onStepSelect) && idx < activeIdx;

            const inner = (
              <>
                {isCompleted ? (
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-sm bg-success-container text-on-success-container">
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      check
                    </span>
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center justify-center px-2 py-0.5 rounded-sm font-mono text-mono-sm ${
                      isActive
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container border border-outline-variant text-on-surface-variant"
                    }`}
                  >
                    {step.num}
                  </span>
                )}
                <span className={isActive ? "font-semibold" : ""}>
                  {step.label}
                </span>
              </>
            );

            return (
              <React.Fragment key={step.id}>
                {idx > 0 && (
                  <span className="text-outline" aria-hidden="true">
                    /
                  </span>
                )}
                {canNavigate ? (
                  <button
                    type="button"
                    onClick={() => onStepSelect?.(step.id)}
                    className="inline-flex items-center gap-2 font-body text-label-md text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer transition-colors duration-state-change"
                  >
                    {inner}
                  </button>
                ) : (
                  <span
                    aria-current={isActive ? "step" : undefined}
                    className={`inline-flex items-center gap-2 font-body text-label-md ${
                      isActive ? "text-on-surface" : "text-on-surface-variant"
                    }`}
                  >
                    {inner}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant bg-surface-container-low no-print">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
            Agent Trio
          </span>
          <span className="font-body text-label-md text-on-surface-variant">
            Plan → Build → Review
          </span>
        </div>
      </footer>
    </div>
  );
}
