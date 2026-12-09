"use client";

import React, { useState } from "react";
import type { AIProvider, EventBrief } from "@/lib/types";
import {
  EVENT_TYPE_OPTIONS,
  eventBriefSchema,
  getTodayLocalISO,
  type EventBriefFieldErrors,
  type EventBriefFormInput,
} from "@/lib/validation";

interface EventFormProps {
  initialValues: EventBrief;
  provider: AIProvider;
  onProviderChange: (provider: AIProvider) => void;
  onSubmit: (brief: EventBrief) => void;
}

export function EventForm({
  initialValues,
  provider,
  onProviderChange,
  onSubmit,
}: EventFormProps) {
  const [formState, setFormState] = useState<EventBriefFormInput>({
    eventType: initialValues.eventType,
    date: initialValues.date,
    budget: String(initialValues.budget),
    guests: String(initialValues.guests),
    city: initialValues.city ?? "",
  });

  const [errors, setErrors] = useState<EventBriefFieldErrors>({});

  const updateField = <K extends keyof EventBriefFormInput>(
    field: K,
    value: string
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = eventBriefSchema.safeParse({
      eventType: formState.eventType,
      date: formState.date,
      budget: formState.budget.trim() === "" ? NaN : Number(formState.budget),
      guests: formState.guests.trim() === "" ? NaN : Number(formState.guests),
      city: formState.city,
    });

    if (!parsed.success) {
      const nextErrors: EventBriefFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof EventBriefFormInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmit(parsed.data);
  };

  const inputBaseClass =
    "w-full bg-surface-container-lowest text-on-surface placeholder-outline border rounded-md px-gutter-md py-3 focus:outline-none focus:ring-2 transition-colors duration-state-change ease-state-change";

  const getBorderClass = (hasError: boolean) =>
    hasError
      ? "border-error focus:border-error focus:ring-error"
      : "border-outline-variant focus:border-primary focus:ring-primary";

  const minDate = getTodayLocalISO();

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg"
    >
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">
              Your event brief
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Add the details your planning team should work with.
            </p>
          </div>

          <div
            role="group"
            aria-label="AI provider"
            className="inline-flex items-center bg-surface-container-low border border-outline-variant rounded-full p-0.5 shrink-0"
          >
            {(["groq", "gemini"] as const).map((option) => {
              const selected = provider === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onProviderChange(option)}
                  className={`px-3 py-1 rounded-full font-mono text-mono-sm uppercase tracking-wider transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    selected
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {option === "groq" ? "Groq" : "Gemini"}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {/* Event type */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-lg text-on-surface">
              Event type
            </span>
            <select
              name="eventType"
              value={formState.eventType}
              onChange={(e) => updateField("eventType", e.target.value)}
              aria-invalid={Boolean(errors.eventType)}
              aria-describedby={errors.eventType ? "error-eventType" : undefined}
              className={`${inputBaseClass} font-body text-body-md ${getBorderClass(Boolean(errors.eventType))}`}
            >
              {EVENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.eventType && (
              <span
                id="error-eventType"
                role="alert"
                className="font-body text-label-md text-error"
              >
                {errors.eventType}
              </span>
            )}
          </label>

          {/* Date */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-lg text-on-surface">Date</span>
            <input
              type="date"
              name="date"
              min={minDate}
              value={formState.date}
              onChange={(e) => updateField("date", e.target.value)}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? "error-date" : undefined}
              className={`${inputBaseClass} font-mono text-mono-md tabular-nums ${getBorderClass(Boolean(errors.date))}`}
            />
            {errors.date && (
              <span
                id="error-date"
                role="alert"
                className="font-body text-label-md text-error"
              >
                {errors.date}
              </span>
            )}
          </label>

          {/* Budget (₹) */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-lg text-on-surface">
              Budget (₹)
            </span>
            <div className="relative flex items-center">
              <span
                className="absolute left-gutter-md font-mono text-mono-md text-on-surface-variant pointer-events-none"
                aria-hidden="true"
              >
                ₹
              </span>
              <input
                type="number"
                name="budget"
                min={1}
                max={100000000}
                step={500}
                value={formState.budget}
                onChange={(e) => updateField("budget", e.target.value)}
                placeholder="120000"
                inputMode="numeric"
                aria-invalid={Boolean(errors.budget)}
                aria-describedby={errors.budget ? "error-budget" : undefined}
                className={`w-full bg-surface-container-lowest text-on-surface placeholder-outline border rounded-md pl-9 pr-gutter-md py-3 font-mono text-mono-md tabular-nums focus:outline-none focus:ring-2 transition-colors duration-state-change ease-state-change ${getBorderClass(Boolean(errors.budget))}`}
              />
            </div>
            {errors.budget && (
              <span
                id="error-budget"
                role="alert"
                className="font-body text-label-md text-error"
              >
                {errors.budget}
              </span>
            )}
          </label>

          {/* Number of guests */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-lg text-on-surface">
              Number of guests
            </span>
            <input
              type="number"
              name="guests"
              min={1}
              max={10000}
              step={1}
              value={formState.guests}
              onChange={(e) => updateField("guests", e.target.value)}
              placeholder="40"
              inputMode="numeric"
              aria-invalid={Boolean(errors.guests)}
              aria-describedby={errors.guests ? "error-guests" : undefined}
              className={`${inputBaseClass} font-mono text-mono-md tabular-nums ${getBorderClass(Boolean(errors.guests))}`}
            />
            {errors.guests && (
              <span
                id="error-guests"
                role="alert"
                className="font-body text-label-md text-error"
              >
                {errors.guests}
              </span>
            )}
          </label>

          {/* City (optional) */}
          <label className="md:col-span-2 flex flex-col gap-gutter-xs">
            <span className="font-body text-label-lg text-on-surface">
              City{" "}
              <span className="text-on-surface-variant font-normal">
                (optional)
              </span>
            </span>
            <input
              type="text"
              name="city"
              maxLength={60}
              value={formState.city}
              onChange={(e) => updateField("city", e.target.value)}
              placeholder="e.g., Bengaluru, Mumbai, Delhi"
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? "error-city" : undefined}
              className={`${inputBaseClass} font-body text-body-md ${getBorderClass(Boolean(errors.city))}`}
            />
            {errors.city && (
              <span
                id="error-city"
                role="alert"
                className="font-body text-label-md text-error"
              >
                {errors.city}
              </span>
            )}
          </label>
        </div>
      </div>

      {/* Submit Row */}
      <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3 min-h-[44px] rounded-full font-body text-label-lg hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span>Plan my event</span>
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </button>
        <p className="font-body text-body-md text-on-surface-variant">
          The team will build and review your plan.
        </p>
      </div>
    </form>
  );
}
