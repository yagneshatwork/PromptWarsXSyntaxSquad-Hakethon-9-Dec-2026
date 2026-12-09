import { formatINR } from "./format";
import type { EventBrief, EventTypeValue, PlanIssue } from "./types";
import { getTodayLocalISO } from "./validation";

export interface DraftSectionsForCheck {
  schedule: Array<{ time: string; title: string; description: string }>;
  budgetItems: Array<{ category: string; amount: number }>;
  checklistGroups: Array<{ deadlineLabel: string; tasks: string[] }>;
}

const PER_GUEST_THRESHOLDS: Record<
  EventTypeValue,
  { serious: number; tight: number }
> = {
  "wedding-reception": { serious: 800, tight: 1500 },
  "product-launch": { serious: 700, tight: 1300 },
  "team-offsite": { serious: 600, tight: 1200 },
  "birthday-dinner": { serious: 500, tight: 1000 },
  housewarming: { serious: 400, tight: 800 },
};

function parseTimeToMinutes(timeStr: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function isBriefLevelRealismIssue(issue: PlanIssue): boolean {
  return (
    issue.source === "code" &&
    issue.section === "budget" &&
    issue.problem.includes("per guest")
  );
}

export function isPastDateIssue(issue: PlanIssue): boolean {
  return (
    issue.source === "code" &&
    issue.section === "general" &&
    issue.problem.toLowerCase().includes("past")
  );
}

/**
 * Deterministic TypeScript checks (no AI):
 * - budget total <= user's budget
 * - no overlapping or out-of-order schedule time slots
 * - no empty sections (schedule, budget, checklist)
 * - event date is not in the past
 * - budget realism relative to guest count with concrete suggestions
 */
export function runDeterministicChecks(
  brief: EventBrief,
  draft: DraftSectionsForCheck
): PlanIssue[] {
  const issues: PlanIssue[] = [];

  // 1. Date not in the past
  const todayISO = getTodayLocalISO();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(brief.date) || brief.date < todayISO) {
    issues.push({
      section: "general",
      severity: "high",
      problem: `Event date (${brief.date}) is in the past.`,
      fix: `Pick today (${todayISO}) or a future date in the event brief.`,
      source: "code",
    });
  }

  // 2. Empty sections checks
  const validScheduleSlots = draft.schedule.filter(
    (s) => s.time.trim() && s.title.trim() && s.description.trim()
  );
  if (draft.schedule.length === 0 || validScheduleSlots.length !== draft.schedule.length) {
    issues.push({
      section: "schedule",
      severity: "high",
      problem: "Schedule section is empty or contains incomplete slots.",
      fix: "Provide at least 4 complete schedule slots with HH:MM time, title, and description.",
      source: "code",
    });
  }

  const validBudgetItems = draft.budgetItems.filter(
    (b) => b.category.trim() && Number.isFinite(b.amount) && b.amount > 0
  );
  if (draft.budgetItems.length === 0 || validBudgetItems.length !== draft.budgetItems.length) {
    issues.push({
      section: "budget",
      severity: "high",
      problem: "Budget section is empty or has invalid line items.",
      fix: "Provide valid budget categories with positive whole-rupee amounts.",
      source: "code",
    });
  }

  const validChecklistGroups = draft.checklistGroups.filter(
    (g) =>
      g.deadlineLabel.trim().length > 0 &&
      g.tasks.length > 0 &&
      g.tasks.every((t) => t.trim().length > 0)
  );
  if (
    draft.checklistGroups.length === 0 ||
    validChecklistGroups.length !== draft.checklistGroups.length
  ) {
    issues.push({
      section: "checklist",
      severity: "high",
      problem: "Checklist section has empty deadline groups or blank tasks.",
      fix: "Ensure every deadline group has a label and at least 2 concrete tasks.",
      source: "code",
    });
  }

  // 3. No overlapping / out-of-order schedule time slots
  let previousMinutes: number | null = null;
  let previousLabel = "";
  for (const slot of draft.schedule) {
    const mins = parseTimeToMinutes(slot.time);
    if (mins === null) {
      issues.push({
        section: "schedule",
        severity: "high",
        problem: `Schedule slot "${slot.title}" has an invalid time "${slot.time}".`,
        fix: "Use valid 24-hour HH:MM start times (00:00 to 23:59).",
        source: "code",
      });
      continue;
    }

    if (previousMinutes !== null && mins <= previousMinutes) {
      const relation = mins === previousMinutes ? "overlaps" : "starts before";
      issues.push({
        section: "schedule",
        severity: "high",
        problem: `Schedule slot "${slot.time} ${slot.title}" ${relation} "${previousLabel}".`,
        fix: "Adjust schedule start times so every session follows strictly in chronological order with no overlapping times.",
        source: "code",
      });
    }
    previousMinutes = mins;
    previousLabel = `${slot.time} ${slot.title}`;
  }

  // 4. Budget total <= user's budget
  const totalBudget = draft.budgetItems.reduce((sum, item) => sum + item.amount, 0);
  if (totalBudget > brief.budget) {
    const overrun = totalBudget - brief.budget;
    issues.push({
      section: "budget",
      severity: "high",
      problem: `Budget total (${formatINR(totalBudget)}) exceeds your ${formatINR(brief.budget)} cap by ${formatINR(overrun)}.`,
      fix: `Cut nonessential line items by at least ${formatINR(overrun)} so the total is ${formatINR(brief.budget)} or less.`,
      source: "code",
    });
  }

  // 5. Budget realism for guest count
  const thresholds = PER_GUEST_THRESHOLDS[brief.eventType];
  const perGuest = brief.budget / brief.guests;

  if (perGuest < thresholds.serious) {
    const minRecommendedBudget = brief.guests * thresholds.serious;
    const maxRecommendedGuests = Math.max(
      1,
      Math.floor(brief.budget / thresholds.serious)
    );
    issues.push({
      section: "budget",
      severity: "high",
      problem: `Budget of ${formatINR(Math.round(perGuest))} per guest is unrealistic for ${brief.guests} guests (${formatINR(brief.budget)} total).`,
      fix: `Increase the budget to at least ${formatINR(minRecommendedBudget)} (~${formatINR(thresholds.serious)}/guest), reduce guests to around ${maxRecommendedGuests}, or switch to a light refreshments-only format at a free/home venue.`,
      source: "code",
    });
  } else if (perGuest < thresholds.tight) {
    const comfortableBudget = brief.guests * thresholds.tight;
    issues.push({
      section: "budget",
      severity: "medium",
      problem: `Budget of ${formatINR(Math.round(perGuest))} per guest is tight for ${brief.guests} guests.`,
      fix: `Expect modest catering and minimal decor, or add roughly ${formatINR(comfortableBudget - brief.budget)} to reach a comfortable ${formatINR(thresholds.tight)}/guest.`,
      source: "code",
    });
  }

  return issues;
}

export function mergeIssues(
  codeIssues: PlanIssue[],
  aiIssues: Omit<PlanIssue, "source">[]
): PlanIssue[] {
  const merged: PlanIssue[] = [...codeIssues];

  for (const ai of aiIssues) {
    // Avoid exact duplicate budget overrun wording if deterministic check already flagged it
    const isDuplicateOverrun =
      ai.section === "budget" &&
      ai.severity === "high" &&
      codeIssues.some(
        (c) =>
          c.section === "budget" &&
          c.problem.toLowerCase().includes("exceeds your")
      ) &&
      (ai.problem.toLowerCase().includes("exceed") ||
        ai.problem.toLowerCase().includes("over budget") ||
        ai.problem.toLowerCase().includes("overrun"));

    if (!isDuplicateOverrun) {
      merged.push({ ...ai, source: "ai" });
    }
  }

  return merged;
}
