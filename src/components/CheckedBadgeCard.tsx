import React from "react";

interface CheckedBadgeCardProps {
  note: string;
  hasSeriousIssues?: boolean;
}

export function CheckedBadgeCard({
  note,
  hasSeriousIssues = false,
}: CheckedBadgeCardProps) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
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
          <span>Checked by Devil&apos;s Advocate</span>
        </span>
      )}
      <p className="font-body text-body-md text-on-surface-variant">{note}</p>
    </div>
  );
}
