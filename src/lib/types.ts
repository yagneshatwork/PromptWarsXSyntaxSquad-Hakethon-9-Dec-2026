export type AppStep = "brief" | "working" | "plan";

export type AIProvider = "groq" | "gemini";

export type PlanTab = "schedule" | "budget" | "checklist" | "review";

export type EventTypeValue =
  | "team-offsite"
  | "birthday-dinner"
  | "product-launch"
  | "wedding-reception"
  | "housewarming";

export interface EventBrief {
  eventType: EventTypeValue;
  date: string; // YYYY-MM-DD
  budget: number;
  guests: number;
  city?: string;
}

export type AgentId = "mastermind" | "workhorse" | "devils-advocate";

export type TimelineStatus = "done" | "warning" | "revised";

export type IssueSection = "schedule" | "budget" | "checklist" | "general";
export type IssueSeverity = "high" | "medium" | "low";
export type IssueSource = "code" | "ai";

export interface PlanIssue {
  section: IssueSection;
  severity: IssueSeverity;
  problem: string;
  fix: string;
  source: IssueSource;
}

export interface AgentTimelineItem {
  id: string;
  agent: AgentId;
  timestamp: string;
  roundNumber: number;
  roundLabel: string;
  headline: string;
  detail: string;
  status: TimelineStatus;
  issues?: PlanIssue[];
  fixedSummary?: string[];
}

export interface ScheduleSlot {
  id: string;
  time: string;
  title: string;
  description: string;
  accent: "primary" | "secondary" | "success";
}

export interface BudgetLineItem {
  id: string;
  category: string;
  amount: number;
  sharePercent: number;
  barColorClass: string;
}

export interface ChecklistTask {
  id: string;
  label: string;
  completed: boolean;
}

export interface ChecklistGroup {
  id: string;
  deadlineLabel: string;
  tasks: ChecklistTask[];
}

export interface ReviewFinding {
  id: string;
  kind: "fixed" | "unresolved";
  badge: string;
  title: string;
  description: string;
  section: IssueSection;
  severity: IssueSeverity;
  source: IssueSource;
  resolvedInRound?: number;
}

export interface GeneratedEventPlan {
  provider: AIProvider;
  brief: EventBrief;
  eventTitle: string;
  cityDisplay: string;
  formattedDateShort: string; // e.g. "20 Feb 2027"
  formattedDateLong: string; // e.g. "Saturday, 20 February 2027"
  timeline: AgentTimelineItem[];
  totalDraftAmount: number;
  totalRevisedAmount: number;
  headroomAmount: number;
  utilizationPercent: number;
  schedule: ScheduleSlot[];
  scheduleAtAGlanceTitle: string;
  scheduleAtAGlanceSummary: string;
  budgetItems: BudgetLineItem[];
  checklistGroups: ChecklistGroup[];
  nextDeadlineHeading: string;
  nextDeadlineSummary: string;
  hasSeriousIssues: boolean;
  revisionRoundsUsed: number;
  reviewRoundsSummary: string;
  reviewFindings: ReviewFinding[];
  reviewAtAGlanceTitle: string;
  reviewAtAGlanceSummary: string;
  checkedBannerNote: string;
}

export type StreamErrorCode =
  | "CONFIG_ERROR"
  | "VALIDATION_ERROR"
  | "RATE_LIMIT"
  | "API_ERROR";

export type PlanStreamEvent =
  | {
      type: "agent_status";
      agent: AgentId;
      round: number;
      roundLabel: string;
      message: string;
    }
  | {
      type: "timeline_item";
      round: number;
      item: AgentTimelineItem;
    }
  | {
      type: "complete";
      plan: GeneratedEventPlan;
    }
  | {
      type: "error";
      code: StreamErrorCode;
      message: string;
      retryable: boolean;
    };
