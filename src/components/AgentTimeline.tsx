"use client";

import React, { useEffect, useState } from "react";
import { formatINR, formatShortDate } from "@/lib/format";
import type {
  AgentId,
  AgentTimelineItem,
  AIProvider,
  EventBrief,
} from "@/lib/types";
import { EVENT_TYPE_OPTIONS } from "@/lib/validation";

interface AgentMeta {
  name: string;
  icon: string;
  badgeClass: string;
  nameColorClass: string;
}

const AGENT_META: Record<AgentId, AgentMeta> = {
  mastermind: {
    name: "Mastermind",
    icon: "explore",
    badgeClass: "bg-primary-container text-on-primary-container",
    nameColorClass: "text-primary",
  },
  workhorse: {
    name: "Workhorse",
    icon: "hardware",
    badgeClass: "bg-secondary-container text-on-secondary-container",
    nameColorClass: "text-secondary",
  },
  "devils-advocate": {
    name: "Devil's Advocate",
    icon: "search",
    badgeClass: "bg-error-container text-on-error-container",
    nameColorClass: "text-tertiary",
  },
};

const STAGE_STEPS: Array<{ id: AgentId; label: string }> = [
  { id: "mastermind", label: "Plan" },
  { id: "workhorse", label: "Build" },
  { id: "devils-advocate", label: "Review" },
];

function getStatusIcon(status: AgentTimelineItem["status"]): string {
  if (status === "warning") return "warning";
  if (status === "revised") return "autorenew";
  return "check";
}

export interface TimelineErrorState {
  message: string;
  retryable: boolean;
  retriesRemaining: number;
}

interface AgentTimelineProps {
  brief: EventBrief;
  provider: AIProvider;
  timelineItems: AgentTimelineItem[];
  activeAgent: {
    agent: AgentId;
    round: number;
    roundLabel: string;
    message: string;
  } | null;
  currentRound: number;
  isComplete: boolean;
  hasSeriousIssues: boolean;
  errorState: TimelineErrorState | null;
  onRetry: () => void;
  onSwitchProvider: (provider: AIProvider) => void;
  onViewFinalPlan: () => void;
  onBackToBrief: () => void;
}

export function AgentTimeline({
  brief,
  provider,
  timelineItems,
  activeAgent,
  currentRound,
  isComplete,
  hasSeriousIssues,
  errorState,
  onRetry,
  onSwitchProvider,
  onViewFinalPlan,
  onBackToBrief,
}: AgentTimelineProps) {
  const [expandedIssueKeys, setExpandedIssueKeys] = useState<
    Record<string, boolean>
  >({});
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  const isRunning = !isComplete && !errorState;

  useEffect(() => {
    if (!isRunning) return;
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);
    return () => clearInterval(timer);
  }, [isRunning, brief, provider]);

  const toggleIssueFix = (key: string) => {
    setExpandedIssueKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const alternateProvider: AIProvider = provider === "groq" ? "gemini" : "groq";
  const alternateLabel = alternateProvider === "groq" ? "Groq" : "Gemini";

  const eventTitle =
    EVENT_TYPE_OPTIONS.find((opt) => opt.value === brief.eventType)?.label ??
    "Team offsite";
  const cityDisplay = brief.city?.trim() ? brief.city.trim() : "Bengaluru";
  const formattedDateShort = formatShortDate(brief.date);

  const roundPillText =
    currentRound === 0 ? "Initial draft" : `Revision ${currentRound} of 2`;

  // Smooth stage progress calculation
  const completedAgents = new Set(timelineItems.map((i) => i.agent));
  const stageProgressPct = isComplete
    ? 100
    : activeAgent?.agent === "devils-advocate"
      ? currentRound > 0
        ? 92
        : 78
      : activeAgent?.agent === "workhorse"
        ? currentRound > 0
          ? 85
          : 48
        : 20;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left Column: Agent Activity Timeline */}
      <section
        aria-label="Agent activity timeline"
        aria-live="polite"
        className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-on-surface">
              Agent activity
            </h2>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {(elapsedMs / 1000).toFixed(1)}s
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-body text-label-md ${
                  errorState
                    ? "bg-error-container text-on-error-container"
                    : isComplete && hasSeriousIssues
                      ? "bg-warning-container text-on-warning-container"
                      : "bg-success-container text-on-success-container"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    errorState
                      ? "bg-error"
                      : isComplete && hasSeriousIssues
                        ? "bg-warning"
                        : `bg-success ${!isComplete ? "animate-pulse" : ""}`
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {errorState
                    ? "Paused"
                    : isComplete
                      ? hasSeriousIssues
                        ? "Needs review"
                        : "Done"
                      : "Live"}
                </span>
              </span>
              <span className="px-3 py-1 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums">
                {roundPillText}
              </span>
            </div>
          </div>

          {/* Smooth Stage Progress Bar */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              {STAGE_STEPS.map((stage) => {
                const isActive = activeAgent?.agent === stage.id && !isComplete;
                const isDone = isComplete || completedAgents.has(stage.id);
                const meta = AGENT_META[stage.id];
                return (
                  <div
                    key={stage.id}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span
                      className={`w-2 h-2 rounded-full transition-colors duration-state-change ${
                        isActive
                          ? "bg-primary animate-pulse"
                          : isDone
                            ? "bg-success"
                            : "bg-outline-variant"
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`font-body text-label-md ${
                        isActive
                          ? "text-on-surface font-semibold"
                          : isDone
                            ? "text-on-surface"
                            : "text-on-surface-variant"
                      }`}
                    >
                      {meta.name} · {stage.label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  errorState
                    ? "bg-error"
                    : isComplete && !hasSeriousIssues
                      ? "bg-success"
                      : "bg-primary"
                }`}
                style={{ width: `${stageProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Timeline Items */}
        <div className="flex flex-col gap-gutter-sm">
          {timelineItems.map((item, index) => {
            const meta = AGENT_META[item.agent];
            const isWarningCard = item.status === "warning";
            const isLastVisible = index === timelineItems.length - 1;
            const showDivider =
              !isWarningCard &&
              (!isLastVisible || Boolean(activeAgent) || Boolean(errorState));

            const issueList = item.issues ?? [];
            const fixedList = item.fixedSummary ?? [];

            const renderIssues = (isErrSurface: boolean) =>
              issueList.length > 0 && (
                <ul
                  className={`mt-1 flex flex-col gap-1.5 border-t pt-1.5 ${
                    isErrSurface ? "border-error/25" : "border-outline-variant/60"
                  }`}
                >
                  {issueList.map((issue, idx) => {
                    const key = `${item.id}-${idx}`;
                    const isExpanded = Boolean(expandedIssueKeys[key]);
                    return (
                      <li
                        key={key}
                        className={`rounded-sm px-2.5 py-1.5 font-body text-label-md text-on-surface flex flex-col gap-1 ${
                          isErrSurface
                            ? "bg-surface-container-lowest/90"
                            : "bg-surface-container-lowest border border-outline-variant"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`font-mono text-mono-sm uppercase tracking-wider ${
                              issue.severity === "high"
                                ? "text-error"
                                : "text-warning"
                            }`}
                          >
                            {issue.severity} · {issue.section} · {issue.source}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleIssueFix(key)}
                            className="font-body text-label-md text-primary hover:underline cursor-pointer"
                          >
                            {isExpanded ? "Hide fix" : "Suggested fix"}
                          </button>
                        </div>
                        <span>{issue.problem}</span>
                        {isExpanded && (
                          <span className="text-on-surface-variant border-t border-outline-variant/60 pt-1">
                            Fix: {issue.fix}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              );

            if (isWarningCard) {
              return (
                <div
                  key={item.id}
                  className="animate-surface-enter bg-error-container border border-error rounded-lg p-gutter-md flex gap-gutter-sm"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-surface-container-lowest text-error shrink-0 mt-0.5">
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      {meta.icon}
                    </span>
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-headline text-label-lg text-on-error-container">
                          {meta.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest text-on-error-container font-mono text-mono-sm">
                          {item.roundLabel}
                        </span>
                      </div>
                      <span className="font-mono text-mono-sm text-on-error-container tabular-nums">
                        {item.timestamp}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-on-error-container">
                      <span
                        className="material-symbols-outlined text-body-md"
                        aria-hidden="true"
                      >
                        {getStatusIcon(item.status)}
                      </span>
                      <span className="font-body text-title-md font-semibold">
                        {item.headline}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-on-error-container">
                      {item.detail}
                    </p>

                    {fixedList.length > 0 && (
                      <ul className="mt-1 flex flex-col gap-1 border-t border-error/25 pt-1.5">
                        {fixedList.map((fixedText, idx) => (
                          <li
                            key={idx}
                            className="font-body text-label-md text-on-error-container flex items-start gap-1.5"
                          >
                            <span
                              className="material-symbols-outlined text-body-md shrink-0 mt-0.5"
                              aria-hidden="true"
                            >
                              check
                            </span>
                            <span>{fixedText}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {renderIssues(true)}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className={`animate-surface-enter flex gap-gutter-sm pt-1 ${
                  showDivider ? "pb-gutter-sm border-b border-outline-variant" : ""
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 mt-0.5 ${meta.badgeClass}`}
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    {meta.icon}
                  </span>
                </span>
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span
                        className={`font-headline text-label-lg ${meta.nameColorClass}`}
                      >
                        {meta.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface-variant font-mono text-mono-sm">
                        {item.roundLabel}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {item.timestamp}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-on-surface">
                    <span
                      className="material-symbols-outlined text-body-md text-success"
                      aria-hidden="true"
                    >
                      {getStatusIcon(item.status)}
                    </span>
                    <span className="font-body text-title-md">
                      {item.headline}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {item.detail}
                  </p>

                  {fixedList.length > 0 && (
                    <ul className="mt-1 flex flex-col gap-1 border-t border-outline-variant/60 pt-1.5">
                      {fixedList.map((fixedText, idx) => (
                        <li
                          key={idx}
                          className="font-body text-label-md text-success flex items-start gap-1.5"
                        >
                          <span
                            className="material-symbols-outlined text-body-md shrink-0 mt-0.5"
                            aria-hidden="true"
                          >
                            check
                          </span>
                          <span>{fixedText}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {renderIssues(false)}
                </div>
              </div>
            );
          })}

          {/* Live active agent typing indicator */}
          {activeAgent && !errorState && !isComplete && (
            <div className="animate-surface-enter flex items-start gap-gutter-sm pt-2 text-on-surface-variant">
              <span
                className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 mt-0.5 ring-4 ring-primary/15 ${AGENT_META[activeAgent.agent].badgeClass}`}
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  {AGENT_META[activeAgent.agent].icon}
                </span>
              </span>
              <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-headline text-label-lg text-on-surface">
                    {AGENT_META[activeAgent.agent].name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface-variant font-mono text-mono-sm">
                    {activeAgent.roundLabel}
                  </span>
                  <span
                    className="inline-flex items-center gap-1"
                    aria-label="Working"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-outline animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-outline animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-outline animate-bounce [animation-delay:300ms]" />
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">
                  {activeAgent.message}
                </p>
              </div>
            </div>
          )}

          {/* Error & Limited Retry Card */}
          {errorState && (
            <div
              role="alert"
              className="animate-surface-enter bg-error-container border border-error rounded-lg p-gutter-md flex flex-col gap-gutter-sm mt-1"
            >
              <div className="flex items-start gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-surface-container-lowest text-error shrink-0">
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    error
                  </span>
                </span>
                <div className="flex-1 flex flex-col gap-1">
                  <h3 className="font-headline text-title-md text-on-error-container">
                    Could not finish planning
                  </h3>
                  <p className="font-body text-body-md text-on-error-container">
                    {errorState.message}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm pl-11">
                {errorState.retryable && errorState.retriesRemaining > 0 && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-md py-2 min-h-[44px] rounded-full font-body text-label-lg hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      refresh
                    </span>
                    <span>
                      Try again ({errorState.retriesRemaining} left)
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSwitchProvider(alternateProvider)}
                  className="inline-flex items-center justify-center gap-gutter-xs bg-surface-container-lowest text-primary border border-primary px-gutter-md py-2 min-h-[44px] rounded-full font-body text-label-lg hover:bg-surface-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
                >
                  <span>Switch to {alternateLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToBrief}
                  className="inline-flex items-center justify-center gap-gutter-xs bg-surface-container-lowest text-on-surface border border-outline-variant px-gutter-md py-2 min-h-[44px] rounded-full font-body text-label-lg hover:bg-surface-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
                >
                  <span>Edit brief</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Right Column: Brief Snapshot + Review Complete CTA */}
      <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
        <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
              Brief Snapshot
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              {eventTitle}
            </h2>
          </div>

          <dl className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="font-body text-body-md text-on-surface-variant">
                City
              </dt>
              <dd className="font-body text-label-lg text-on-surface">
                {cityDisplay}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="font-body text-body-md text-on-surface-variant">
                Date
              </dt>
              <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                {formattedDateShort}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="font-body text-body-md text-on-surface-variant">
                Guests
              </dt>
              <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                {brief.guests}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="font-body text-body-md text-on-surface-variant">
                Budget cap
              </dt>
              <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                {formatINR(brief.budget)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="font-body text-body-md text-on-surface-variant">
                Model engine
              </dt>
              <dd className="font-mono text-mono-sm uppercase tracking-wider text-on-surface">
                {provider}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={onBackToBrief}
            className="self-start font-body text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer"
          >
            Edit brief
          </button>
        </div>

        {/* Review Complete / Serious Issues Card */}
        {isComplete ? (
          <div
            className={`animate-surface-enter bg-surface-container-lowest border rounded-xl p-gutter-lg flex flex-col gap-gutter-md ${
              hasSeriousIssues ? "border-warning" : "border-success"
            }`}
          >
            {hasSeriousIssues ? (
              <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-body text-label-md">
                <span
                  className="material-symbols-outlined text-body-md"
                  aria-hidden="true"
                >
                  warning
                </span>
                <span>Serious issues remain</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-success-container text-on-success-container font-body text-label-md">
                <span
                  className="material-symbols-outlined text-body-md"
                  aria-hidden="true"
                >
                  check
                </span>
                <span>Review complete</span>
              </span>
            )}

            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-title-lg text-on-surface">
                {hasSeriousIssues
                  ? "Plan built with unresolved issues."
                  : "Your plan is checked and ready!"}
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                {hasSeriousIssues
                  ? "Open the Review tab to see what still needs your attention."
                  : "All serious checks passed and your plan fits your brief."}
              </p>
            </div>

            <button
              type="button"
              onClick={onViewFinalPlan}
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3 min-h-[44px] rounded-full font-body text-label-lg hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span>View final plan</span>
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
          </div>
        ) : (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-surface-variant text-on-surface-variant font-body text-label-md">
              <span>{errorState ? "Stopped" : "Collaborating"}</span>
            </span>
            <p className="font-body text-body-md text-on-surface-variant">
              {errorState
                ? "Your event brief is saved. Retry or adjust your details."
                : "Your trio is building and checking the schedule, budget, and checklist."}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
