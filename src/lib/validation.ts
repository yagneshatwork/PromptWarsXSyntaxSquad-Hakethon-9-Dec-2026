import { z } from "zod";
import type { EventBrief } from "./types";

export const DEFAULT_EVENT_BRIEF: EventBrief = {
  eventType: "team-offsite",
  date: "2027-02-20",
  budget: 120000,
  guests: 40,
  city: "Bengaluru",
};

export const EVENT_TYPE_OPTIONS = [
  { value: "team-offsite", label: "Team offsite" },
  { value: "birthday-dinner", label: "Birthday dinner" },
  { value: "product-launch", label: "Product launch" },
  { value: "wedding-reception", label: "Wedding reception" },
  { value: "housewarming", label: "Housewarming" },
] as const;

export function getTodayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export const eventBriefSchema = z.object({
  eventType: z.enum(
    [
      "team-offsite",
      "birthday-dinner",
      "product-launch",
      "wedding-reception",
      "housewarming",
    ],
    {
      errorMap: () => ({ message: "Please select a valid event type." }),
    }
  ),
  date: z
    .string()
    .trim()
    .length(10, "Please choose a valid event date.")
    .refine(isValidCalendarDate, "Please enter a valid calendar date.")
    .refine((val) => val >= getTodayLocalISO(), {
      message: "Event date cannot be in the past.",
    }),
  budget: z.coerce
    .number({
      invalid_type_error: "Enter a valid budget amount.",
    })
    .finite("Enter a valid budget amount.")
    .positive("Budget must be greater than ₹0.")
    .max(100_000_000, "Budget must be ₹10,00,00,000 or less."),
  guests: z.coerce
    .number({
      invalid_type_error: "Enter a valid guest count.",
    })
    .finite("Enter a valid guest count.")
    .int("Number of guests must be a whole number.")
    .positive("Guests must be at least 1.")
    .max(10_000, "Guests must be 10,000 or fewer."),
  city: z
    .string()
    .trim()
    .max(60, "City must be 60 characters or fewer.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export const aiProviderSchema = z.enum(["groq", "gemini"]);

export const planRequestSchema = eventBriefSchema.extend({
  provider: aiProviderSchema.optional(),
});

export type EventBriefFormInput = {
  eventType: string;
  date: string;
  budget: string;
  guests: string;
  city: string;
};

export type EventBriefFieldErrors = Partial<
  Record<keyof EventBriefFormInput, string>
>;
