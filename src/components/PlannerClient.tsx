"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AgentTimeline,
  type TimelineErrorState,
} from "@/components/AgentTimeline";
import { BudgetTable } from "@/components/BudgetTable";
import { Checklist } from "@/components/Checklist";
import { EventForm } from "@/components/EventForm";
import { MeetYourAgents } from "@/components/MeetYourAgents";
import { PlannerShell } from "@/components/PlannerShell";
import { PrintablePlanReport } from "@/components/PrintablePlanReport";
import { ReviewPanel } from "@/components/ReviewPanel";
import { ScheduleView } from "@/components/ScheduleView";
import { formatINR } from "@/lib/format";
import type {
  AgentId,
  AgentTimelineItem,
  AIProvider,
  AppStep,
  ChecklistGroup,
  EventBrief,
  GeneratedEventPlan,
  PlanStreamEvent,
  PlanTab,
} from "@/lib/types";
import { DEFAULT_EVENT_BRIEF } from "@/lib/validation";

const MAX_MANUAL_RETRIES = 2;

const PLAN_TABS: Array<{ id: PlanTab; label: string; icon: string }> = [
  { id: "schedule", label: "Schedule", icon: "calendar_today" },
  { id: "budget", label: "Budget", icon: "bar_chart" },
  { id: "checklist", label: "Checklist", icon: "checklist" },
  { id: "review", label: "Review", icon: "verified_user" },
];

interface PlannerClientProps {
  defaultProvider: AIProvider;
}

export function PlannerClient({ defaultProvider }: PlannerClientProps) {
  const [step, setStep] = useState<AppStep>("brief");
  const [provider, setProvider] = useState<AIProvider>(defaultProvider);
  const [brief, setBrief] = useState<EventBrief>(DEFAULT_EVENT_BRIEF);
  const [plan, setPlan] = useState<GeneratedEventPlan | null>(null);
  const [activeTab, setActiveTab] = useState<PlanTab>("schedule");
  const [showReportPreview, setShowReportPreview] = useState<boolean>(false);
  const [checklistGroups, setChecklistGroups] = useState<ChecklistGroup[]>([]);

  // Live streaming state for Screen 2
  const [timelineItems, setTimelineItems] = useState<AgentTimelineItem[]>([]);
  const [activeAgent, setActiveAgent] = useState<{
    agent: AgentId;
    round: number;
    roundLabel: string;
    message: string;
  } | null>(null);
  const [currentRound, setCurrentRound] = useState<number>(0);
  const [retriesUsed, setRetriesUsed] = useState<number>(0);
  const [errorState, setErrorState] = useState<TimelineErrorState | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const cancelActiveStream = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cancelActiveStream();
  }, [cancelActiveStream]);

  const startPlanningStream = useCallback(
    async (
      targetBrief: EventBrief,
      targetProvider: AIProvider,
      nextRetriesUsed: number
    ) => {
      cancelActiveStream();
      const controller = new AbortController();
      abortRef.current = controller;

      setPlan(null);
      setTimelineItems([]);
      setCurrentRound(0);
      setErrorState(null);
      setActiveAgent({
        agent: "mastermind",
        round: 0,
        roundLabel: "Initial draft",
        message: "Breaking your event brief into steps and constraints...",
      });

      const retriesRemaining = Math.max(
        0,
        MAX_MANUAL_RETRIES - nextRetriesUsed
      );

      try {
        const response = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...targetBrief, provider: targetProvider }),
          signal: controller.signal,
        });

        if (!response.ok) {
          let message =
            "That didn't work. Your details are safe, so try again.";
          try {
            const errJson = (await response.json()) as { message?: string };
            if (errJson.message) message = errJson.message;
          } catch {
            // Fall back to default message
          }
          setActiveAgent(null);
          setErrorState({
            message,
            retryable: response.status >= 500 || response.status === 429,
            retriesRemaining,
          });
          return;
        }

        if (!response.body) {
          setActiveAgent(null);
          setErrorState({
            message:
              "Streaming response was unavailable. Your details are safe, so try again.",
            retryable: true,
            retriesRemaining,
          });
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let receivedTerminalEvent = false;

        const processLine = (line: string) => {
          const trimmed = line.trim();
          if (!trimmed) return;

          let event: PlanStreamEvent;
          try {
            event = JSON.parse(trimmed) as PlanStreamEvent;
          } catch {
            return;
          }

          if (event.type === "agent_status") {
            setCurrentRound(event.round);
            setActiveAgent({
              agent: event.agent,
              round: event.round,
              roundLabel: event.roundLabel,
              message: event.message,
            });
          } else if (event.type === "timeline_item") {
            setCurrentRound(event.round);
            setTimelineItems((prev) => [...prev, event.item]);
          } else if (event.type === "complete") {
            receivedTerminalEvent = true;
            setActiveAgent(null);
            setPlan(event.plan);
            setChecklistGroups(event.plan.checklistGroups);
          } else if (event.type === "error") {
            receivedTerminalEvent = true;
            setActiveAgent(null);
            setErrorState({
              message: event.message,
              retryable: event.retryable,
              retriesRemaining,
            });
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            processLine(line);
          }
        }

        buffer += decoder.decode();
        if (buffer.trim()) {
          processLine(buffer);
        }

        if (!receivedTerminalEvent && !controller.signal.aborted) {
          setActiveAgent(null);
          setErrorState({
            message:
              "Connection ended before the plan finished. Your details are safe, so try again.",
            retryable: true,
            retriesRemaining,
          });
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setActiveAgent(null);
        setErrorState({
          message:
            "Network error while contacting the planning team. Your details are safe, so try again.",
          retryable: true,
          retriesRemaining,
        });
      }
    },
    [cancelActiveStream]
  );

  const handlePlanSubmit = (nextBrief: EventBrief) => {
    setBrief(nextBrief);
    setRetriesUsed(0);
    setActiveTab("schedule");
    setShowReportPreview(false);
    setStep("working");
    void startPlanningStream(nextBrief, provider, 0);
  };

  const handleRetry = () => {
    if (retriesUsed >= MAX_MANUAL_RETRIES) return;
    const nextCount = retriesUsed + 1;
    setRetriesUsed(nextCount);
    void startPlanningStream(brief, provider, nextCount);
  };

  const handleSwitchProviderAndRetry = (nextProvider: AIProvider) => {
    setProvider(nextProvider);
    setRetriesUsed(0);
    void startPlanningStream(brief, nextProvider, 0);
  };

  const handleBackToBrief = () => {
    cancelActiveStream();
    setShowReportPreview(false);
    setStep("brief");
  };

  const handleStepSelect = (targetStep: AppStep) => {
    if (targetStep === "brief") {
      cancelActiveStream();
    }
    setShowReportPreview(false);
    setStep(targetStep);
  };

  const handleToggleChecklistTask = (taskId: string) => {
    setChecklistGroups((prev) =>
      prev.map((group) => ({
        ...group,
        tasks: group.tasks.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        ),
      }))
    );
  };

  const handleAddChecklistTask = (groupId: string, label: string) => {
    const newId = `task-custom-${Date.now()}`;
    setChecklistGroups((prev) =>
      prev.map((group) =>
        group.id === groupId
          ? {
              ...group,
              tasks: [...group.tasks, { id: newId, label, completed: false }],
            }
          : group
      )
    );
  };

  const handlePlanAnother = () => {
    cancelActiveStream();
    setShowReportPreview(false);
    setStep("brief");
    setActiveTab("schedule");
  };

  const handleDownloadPdf = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const hasSeriousIssues = plan ? plan.hasSeriousIssues : false;

  return (
    <PlannerShell
      currentStep={step}
      planHasSeriousIssues={hasSeriousIssues}
      onStepSelect={handleStepSelect}
    >
      {/* SCREEN 1: EVENT BRIEF */}
      {step === "brief" && (
        <div className="animate-surface-enter flex flex-col gap-gutter-lg">
          <section className="flex flex-col gap-gutter-xs max-w-3xl">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-primary">
              AI Event Planning / 01
            </span>
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
              Plan an event. <span className="text-primary">Bring a team.</span>
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              Give three AI agents a brief. Get one event plan they&apos;ve
              built, challenged, and checked together.
            </p>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <section
              aria-label="Event details form"
              className="lg:col-span-7 flex"
            >
              <EventForm
                initialValues={brief}
                provider={provider}
                onProviderChange={setProvider}
                onSubmit={handlePlanSubmit}
              />
            </section>
            <div className="lg:col-span-5 flex">
              <MeetYourAgents />
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 2: AGENTS WORKING */}
      {step === "working" && (
        <div className="animate-surface-enter flex flex-col gap-gutter-lg">
          <section className="flex flex-col gap-gutter-xs max-w-3xl">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-primary">
              Planning Room / 02
            </span>
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
              Your agents at work
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              Follow the draft as your agents build it, challenge it, and make
              it better.
            </p>
          </section>

          <AgentTimeline
            brief={brief}
            provider={provider}
            timelineItems={timelineItems}
            activeAgent={activeAgent}
            currentRound={currentRound}
            isComplete={Boolean(plan)}
            hasSeriousIssues={hasSeriousIssues}
            errorState={errorState}
            onRetry={handleRetry}
            onSwitchProvider={handleSwitchProviderAndRetry}
            onViewFinalPlan={() => setStep("plan")}
            onBackToBrief={handleBackToBrief}
          />
        </div>
      )}

      {/* SCREEN 3: FINAL PLAN */}
      {step === "plan" && plan && (
        <>
          {/* Interactive Screen View (hidden during print) */}
          <div className="animate-surface-enter flex flex-col gap-gutter-lg print:hidden">
            {/* Title & Primary Actions */}
            <section className="flex flex-wrap items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-primary">
                  Event Plan / 03
                </span>
                <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface">
                  {plan.eventTitle}
                </h1>
                <p className="font-body text-body-lg text-on-surface-variant">
                  Your plan, checked by deterministic rules and all three
                  agents.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm no-print">
                <button
                  type="button"
                  onClick={handlePlanAnother}
                  className="inline-flex items-center justify-center gap-gutter-sm bg-surface-container-high text-on-surface border border-outline-variant px-gutter-md py-2.5 min-h-[44px] rounded-full font-body text-label-lg hover:bg-surface-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    add
                  </span>
                  <span>Plan another</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReportPreview((prev) => !prev)}
                  aria-pressed={showReportPreview}
                  className="inline-flex items-center justify-center gap-gutter-sm bg-surface-container-lowest text-on-surface border border-outline-variant px-gutter-md py-2.5 min-h-[44px] rounded-full font-body text-label-lg hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    {showReportPreview ? "view_carousel" : "description"}
                  </span>
                  <span>
                    {showReportPreview ? "Tabbed view" : "PDF preview"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-2.5 min-h-[44px] rounded-full font-body text-label-lg hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    download
                  </span>
                  <span>Download PDF</span>
                </button>
              </div>
            </section>

            {showReportPreview ? (
              <PrintablePlanReport
                plan={plan}
                checklistGroups={checklistGroups}
              />
            ) : (
              <>
                {/* 4-Column Summary Bar */}
                <section
                  aria-label="Plan summary metrics"
                  className="bg-surface-container border border-outline-variant rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-outline-variant"
                >
                  <div className="p-gutter-md flex flex-col gap-1">
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
                      Budget used
                    </span>
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      {formatINR(plan.totalRevisedAmount)}
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      of {formatINR(plan.brief.budget)}
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-1">
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
                      Guests
                    </span>
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      {plan.brief.guests}
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-1">
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
                      Date
                    </span>
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      {plan.formattedDateShort}
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-1.5">
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">
                      Review
                    </span>
                    {hasSeriousIssues ? (
                      <span className="inline-flex items-center gap-1 self-start px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-body text-label-md">
                        <span
                          className="material-symbols-outlined text-body-md"
                          aria-hidden="true"
                        >
                          warning
                        </span>
                        <span>Needs review</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 self-start px-3 py-1 rounded-full bg-success-container text-on-success-container font-body text-label-md">
                        <span
                          className="material-symbols-outlined text-body-md"
                          aria-hidden="true"
                        >
                          check
                        </span>
                        <span>Checked</span>
                      </span>
                    )}
                  </div>
                </section>

                {/* Underline Tab Bar */}
                <div
                  className="border-b border-outline-variant flex items-center gap-gutter-lg overflow-x-auto no-print"
                  role="tablist"
                  aria-label="Plan sections"
                >
                  {PLAN_TABS.map((tab) => {
                    const isSelected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        type="button"
                        aria-selected={isSelected}
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-2 pb-3 min-h-[44px] border-b-2 font-body text-label-lg whitespace-nowrap cursor-pointer transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-t-sm ${
                          isSelected
                            ? "border-primary text-primary"
                            : "border-transparent text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          aria-hidden="true"
                        >
                          {tab.icon}
                        </span>
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Tab Panel */}
                <div role="tabpanel" aria-label={activeTab}>
                  {activeTab === "schedule" && <ScheduleView plan={plan} />}
                  {activeTab === "budget" && <BudgetTable plan={plan} />}
                  {activeTab === "checklist" && (
                    <Checklist
                      plan={plan}
                      groups={checklistGroups}
                      onToggleTask={handleToggleChecklistTask}
                      onAddTask={handleAddChecklistTask}
                    />
                  )}
                  {activeTab === "review" && (
                    <ReviewPanel plan={plan} onJumpToTab={setActiveTab} />
                  )}
                </div>
              </>
            )}
          </div>

          {/* Dedicated Full Print / PDF Report (always encapsulates every section, timeline & SVG graphs) */}
          <div className="hidden print:block">
            <PrintablePlanReport
              plan={plan}
              checklistGroups={checklistGroups}
            />
          </div>
        </>
      )}
    </PlannerShell>
  );
}
