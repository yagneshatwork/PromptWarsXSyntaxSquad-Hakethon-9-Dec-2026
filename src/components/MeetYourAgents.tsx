import React from "react";

const AGENTS = [
  {
    name: "Mastermind",
    role: "Plans",
    description: "Sets the direction and priorities.",
    icon: "explore",
    badgeClass: "bg-primary-container text-on-primary-container",
    nameClass: "text-primary",
  },
  {
    name: "Workhorse",
    role: "Builds",
    description: "Turns the brief into a schedule and budget.",
    icon: "hardware",
    badgeClass: "bg-secondary-container text-on-secondary-container",
    nameClass: "text-secondary",
  },
  {
    name: "Devil's Advocate",
    role: "Reviews",
    description: "Checks for risks, overruns, and gaps.",
    icon: "search",
    badgeClass: "bg-error-container text-on-error-container",
    nameClass: "text-tertiary",
  },
] as const;

export function MeetYourAgents() {
  return (
    <aside
      aria-label="Meet your agents"
      className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md w-full"
    >
      <div className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-on-surface">
            Meet your agents
          </h2>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            03
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {AGENTS.map((agent) => (
            <div
              key={agent.name}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3.5 flex items-start gap-gutter-sm"
            >
              <span
                className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 ${agent.badgeClass}`}
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  {agent.icon}
                </span>
              </span>
              <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                <div className="flex items-center gap-gutter-sm">
                  <span className={`font-headline text-title-md ${agent.nameClass}`}>
                    {agent.name}
                  </span>
                  <span className="font-body text-label-md text-on-surface-variant">
                    {agent.role}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">
                  {agent.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trio Collaboration Diagram */}
      <div
        className="bg-surface-container-lowest border border-outline-variant rounded-lg px-gutter-md py-4 flex items-center justify-center"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 320 96"
          className="w-full h-24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="160"
            cy="48"
            r="40"
            stroke="#CAC3D9"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <circle cx="160" cy="48" r="24" stroke="#CAC3D9" strokeWidth="1" />
          <path
            d="M56 54 Q 108 42, 160 22"
            stroke="#CAC3D9"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <path
            d="M160 22 Q 212 42, 264 56"
            stroke="#CAC3D9"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <path
            d="M56 54 L 264 56"
            stroke="#CAC3D9"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* Mastermind Diamond */}
          <rect
            x="50"
            y="48"
            width="12"
            height="12"
            rx="2"
            transform="rotate(45 56 54)"
            fill="#6E44FF"
          />
          {/* Workhorse Circle */}
          <circle cx="160" cy="22" r="7" fill="#006FEF" />
          {/* Devil's Advocate Triangle */}
          <polygon points="264,48 272,62 256,62" fill="#C7323A" />
          {/* Center Spark */}
          <path
            d="M160 41 V55 M153 48 H167"
            stroke="#551EE7"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </aside>
  );
}
