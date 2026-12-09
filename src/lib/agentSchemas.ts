import { z } from "zod";

// 1. Mastermind output: breaks the request into steps (schedule, budget, checklist) with constraints
export const mastermindOutputSchema = z.object({
  directionSummary: z.string().trim().min(10).max(400),
  constraints: z.array(z.string().trim().min(4).max(260)).min(2).max(8),
  scheduleSteps: z.array(z.string().trim().min(4).max(260)).min(3).max(8),
  budgetSteps: z.array(z.string().trim().min(4).max(260)).min(3).max(8),
  checklistSteps: z.array(z.string().trim().min(4).max(260)).min(3).max(8),
});

export type MastermindOutput = z.infer<typeof mastermindOutputSchema>;

// 2. Workhorse full draft output
export const scheduleItemSchema = z.object({
  time: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}$/, "Time must be HH:MM"),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(4).max(280),
});

export const budgetItemSchema = z.object({
  category: z.string().trim().min(2).max(80),
  amount: z.coerce
    .number()
    .finite()
    .positive()
    .transform((val) => Math.max(1, Math.round(val))),
});

export const checklistGroupSchema = z.object({
  deadlineLabel: z.string().trim().min(4).max(60),
  tasks: z.array(z.string().trim().min(4).max(180)).min(2).max(5),
});

export const workhorseOutputSchema = z.object({
  draftSummary: z.string().trim().min(10).max(400),
  schedule: z.array(scheduleItemSchema).min(3).max(8),
  scheduleGlanceTitle: z.string().trim().min(4).max(100),
  scheduleGlanceSummary: z.string().trim().min(10).max(300),
  budgetItems: z.array(budgetItemSchema).min(3).max(8),
  checklistGroups: z.array(checklistGroupSchema).min(2).max(5),
  nextDeadlineHeading: z.string().trim().min(4).max(80),
  nextDeadlineSummary: z.string().trim().min(8).max(280),
});

export type WorkhorseOutput = z.infer<typeof workhorseOutputSchema>;

// 3. Devil's Advocate output: returns issues {section, severity, problem, fix}
export const devilsAdvocateIssueSchema = z.object({
  section: z.enum(["schedule", "budget", "checklist", "general"]),
  severity: z.enum(["high", "medium", "low"]),
  problem: z.string().trim().min(6).max(260),
  fix: z.string().trim().min(8).max(400),
});

export const devilsAdvocateOutputSchema = z.object({
  approved: z.boolean(),
  summary: z.string().trim().min(10).max(360),
  issues: z.array(devilsAdvocateIssueSchema).min(0).max(8),
});

export type DevilsAdvocateOutput = z.infer<typeof devilsAdvocateOutputSchema>;

// Plain JSON Schemas for structured model outputs
export const MASTERMIND_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "directionSummary",
    "constraints",
    "scheduleSteps",
    "budgetSteps",
    "checklistSteps",
  ],
  properties: {
    directionSummary: {
      type: "string",
      description:
        "One warm, concise sentence summarizing the overall event direction.",
    },
    constraints: {
      type: "array",
      minItems: 2,
      maxItems: 6,
      items: { type: "string" },
      description:
        "Key planning constraints derived from the brief (budget cap, guests, date, location, pacing).",
    },
    scheduleSteps: {
      type: "array",
      minItems: 3,
      maxItems: 7,
      items: { type: "string" },
      description: "Ordered steps for Workhorse to turn into the day-of schedule.",
    },
    budgetSteps: {
      type: "array",
      minItems: 3,
      maxItems: 7,
      items: { type: "string" },
      description: "Budget categories and spending priorities to price in INR.",
    },
    checklistSteps: {
      type: "array",
      minItems: 3,
      maxItems: 7,
      items: { type: "string" },
      description: "Prep milestone steps across lead-time deadlines.",
    },
  },
} as const;

export const WORKHORSE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "draftSummary",
    "schedule",
    "scheduleGlanceTitle",
    "scheduleGlanceSummary",
    "budgetItems",
    "checklistGroups",
    "nextDeadlineHeading",
    "nextDeadlineSummary",
  ],
  properties: {
    draftSummary: {
      type: "string",
      description: "Short summary of what Workhorse built and priced.",
    },
    schedule: {
      type: "array",
      minItems: 4,
      maxItems: 7,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["time", "title", "description"],
        properties: {
          time: {
            type: "string",
            description: "24-hour time in HH:MM format, e.g. 09:30.",
          },
          title: { type: "string" },
          description: { type: "string" },
        },
      },
    },
    scheduleGlanceTitle: {
      type: "string",
      description: "Short 3-5 word title for the schedule summary card.",
    },
    scheduleGlanceSummary: {
      type: "string",
      description: "One short sentence summarizing the day's flow.",
    },
    budgetItems: {
      type: "array",
      minItems: 4,
      maxItems: 7,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["category", "amount"],
        properties: {
          category: { type: "string" },
          amount: {
            type: "integer",
            minimum: 1,
            description: "Whole INR amount.",
          },
        },
      },
    },
    checklistGroups: {
      type: "array",
      minItems: 2,
      maxItems: 4,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["deadlineLabel", "tasks"],
        properties: {
          deadlineLabel: {
            type: "string",
            description: 'Deadline heading such as "By 6 Feb 2027".',
          },
          tasks: {
            type: "array",
            minItems: 2,
            maxItems: 4,
            items: { type: "string" },
          },
        },
      },
    },
    nextDeadlineHeading: {
      type: "string",
      description: 'Short heading such as "Next deadline · 13 Feb".',
    },
    nextDeadlineSummary: {
      type: "string",
      description: "One short sentence describing the next upcoming deadline.",
    },
  },
} as const;

export const DEVILS_ADVOCATE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["approved", "summary", "issues"],
  properties: {
    approved: {
      type: "boolean",
      description:
        "True if total budget is within cap and no blocking schedule/checklist issues remain.",
    },
    summary: {
      type: "string",
      description: "Concise 1-sentence review summary.",
    },
    issues: {
      type: "array",
      minItems: 0,
      maxItems: 6,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["section", "severity", "problem", "fix"],
        properties: {
          section: {
            type: "string",
            enum: ["schedule", "budget", "checklist", "general"],
          },
          severity: {
            type: "string",
            enum: ["high", "medium", "low"],
          },
          problem: {
            type: "string",
            description: "Clear short description of the risk, gap, or overrun.",
          },
          fix: {
            type: "string",
            description: "Actionable, concrete fix.",
          },
        },
      },
    },
  },
} as const;
