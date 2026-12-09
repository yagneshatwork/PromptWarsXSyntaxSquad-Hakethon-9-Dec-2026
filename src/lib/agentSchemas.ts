import { z } from "zod";

// 1. Mastermind output: breaks the request into steps (schedule, budget, checklist) with constraints
export const mastermindOutputSchema = z.object({
  directionSummary: z.string().trim().min(10).max(260),
  constraints: z.array(z.string().trim().min(4).max(180)).min(2).max(6),
  scheduleSteps: z.array(z.string().trim().min(4).max(180)).min(3).max(7),
  budgetSteps: z.array(z.string().trim().min(4).max(180)).min(3).max(7),
  checklistSteps: z.array(z.string().trim().min(4).max(180)).min(3).max(7),
});

export type MastermindOutput = z.infer<typeof mastermindOutputSchema>;

// 2. Workhorse full draft output
export const scheduleItemSchema = z.object({
  time: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}$/, "Time must be HH:MM"),
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().min(4).max(180),
});

export const budgetItemSchema = z.object({
  category: z.string().trim().min(2).max(60),
  amount: z.number().finite().int().positive(),
});

export const checklistGroupSchema = z.object({
  deadlineLabel: z.string().trim().min(4).max(40),
  tasks: z.array(z.string().trim().min(4).max(120)).min(2).max(4),
});

export const workhorseOutputSchema = z.object({
  draftSummary: z.string().trim().min(10).max(260),
  schedule: z.array(scheduleItemSchema).min(4).max(7),
  scheduleGlanceTitle: z.string().trim().min(4).max(70),
  scheduleGlanceSummary: z.string().trim().min(10).max(200),
  budgetItems: z.array(budgetItemSchema).min(4).max(7),
  checklistGroups: z.array(checklistGroupSchema).min(2).max(4),
  nextDeadlineHeading: z.string().trim().min(4).max(60),
  nextDeadlineSummary: z.string().trim().min(8).max(180),
});

export type WorkhorseOutput = z.infer<typeof workhorseOutputSchema>;

// Section-only revision schemas for targeted Workhorse fixes
export const workhorseScheduleSectionSchema = z.object({
  revisionSummary: z.string().trim().min(8).max(220),
  schedule: z.array(scheduleItemSchema).min(4).max(7),
  scheduleGlanceTitle: z.string().trim().min(4).max(70),
  scheduleGlanceSummary: z.string().trim().min(10).max(200),
});

export const workhorseBudgetSectionSchema = z.object({
  revisionSummary: z.string().trim().min(8).max(220),
  budgetItems: z.array(budgetItemSchema).min(4).max(7),
});

export const workhorseChecklistSectionSchema = z.object({
  revisionSummary: z.string().trim().min(8).max(220),
  checklistGroups: z.array(checklistGroupSchema).min(2).max(4),
  nextDeadlineHeading: z.string().trim().min(4).max(60),
  nextDeadlineSummary: z.string().trim().min(8).max(180),
});

// 3. Devil's Advocate output: returns issues {section, severity, problem, fix}
export const devilsAdvocateIssueSchema = z.object({
  section: z.enum(["schedule", "budget", "checklist", "general"]),
  severity: z.enum(["high", "medium", "low"]),
  problem: z.string().trim().min(6).max(160),
  fix: z.string().trim().min(8).max(260),
});

export const devilsAdvocateOutputSchema = z.object({
  approved: z.boolean(),
  summary: z.string().trim().min(10).max(240),
  issues: z.array(devilsAdvocateIssueSchema).min(0).max(6),
});

export type DevilsAdvocateOutput = z.infer<typeof devilsAdvocateOutputSchema>;

// Plain JSON Schemas passed to Gemini responseJsonSchema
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

export const WORKHORSE_SCHEDULE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "revisionSummary",
    "schedule",
    "scheduleGlanceTitle",
    "scheduleGlanceSummary",
  ],
  properties: {
    revisionSummary: {
      type: "string",
      description: "Short 1-sentence summary of what was fixed in the schedule.",
    },
    schedule: WORKHORSE_JSON_SCHEMA.properties.schedule,
    scheduleGlanceTitle: WORKHORSE_JSON_SCHEMA.properties.scheduleGlanceTitle,
    scheduleGlanceSummary:
      WORKHORSE_JSON_SCHEMA.properties.scheduleGlanceSummary,
  },
} as const;

export const WORKHORSE_BUDGET_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["revisionSummary", "budgetItems"],
  properties: {
    revisionSummary: {
      type: "string",
      description: "Short 1-sentence summary of what was fixed in the budget.",
    },
    budgetItems: WORKHORSE_JSON_SCHEMA.properties.budgetItems,
  },
} as const;

export const WORKHORSE_CHECKLIST_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "revisionSummary",
    "checklistGroups",
    "nextDeadlineHeading",
    "nextDeadlineSummary",
  ],
  properties: {
    revisionSummary: {
      type: "string",
      description:
        "Short 1-sentence summary of what was fixed in the checklist.",
    },
    checklistGroups: WORKHORSE_JSON_SCHEMA.properties.checklistGroups,
    nextDeadlineHeading: WORKHORSE_JSON_SCHEMA.properties.nextDeadlineHeading,
    nextDeadlineSummary: WORKHORSE_JSON_SCHEMA.properties.nextDeadlineSummary,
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
