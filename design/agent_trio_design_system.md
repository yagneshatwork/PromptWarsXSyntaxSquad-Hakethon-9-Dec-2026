---
name: "Agent Trio"
description: "A friendly, joyous, and warm light-mode event planner where Mastermind, Workhorse and Devil's Advocate plan your event as a team."
---
## Overview
Agent Trio should feel like planning a celebration with three helpful teammates, not reading server logs.
Warm sunlit cream and soft apricot surfaces, rounded cards, roomy spacing and plain, welcoming language.
Each agent has a colour, an icon and a personality:
- Mastermind: joyful violet, compass icon, calm organiser
- Workhorse: bright sky blue, hammer icon, cheerful doer
- Devil's Advocate: warm coral, magnifier icon, honest but kind critic
Never rely on colour alone: always show the agent's name and icon.
## Colors
```yaml
colors:
  primary: "#551EE7"
  on-primary: "#FFFFFF"
  primary-container: "#6E44FF"
  on-primary-container: "#F0EAFF"
  secondary: "#0058BF"
  on-secondary: "#FFFFFF"
  secondary-container: "#006FEF"
  on-secondary-container: "#FEFCFF"
  tertiary: "#A41625"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#C7323A"
  on-tertiary-container: "#FFE8E6"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#93000A"
  success: "#006C4C"
  on-success: "#FFFFFF"
  success-container: "#89F8C7"
  on-success-container: "#002114"
  warning: "#9B4500"
  on-warning: "#FFFFFF"
  warning-container: "#FFDBCA"
  on-warning-container: "#331200"
  background: "#FFF8F5"
  on-background: "#231A12"
  surface: "#FFF8F5"
  surface-dim: "#E9D7CA"
  surface-bright: "#FFF8F5"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#FFF1E8"
  surface-container: "#FEEADD"
  surface-container-high: "#F8E5D8"
  surface-container-highest: "#F2DFD2"
  on-surface: "#231A12"
  surface-variant: "#E6DFF5"
  on-surface-variant: "#484456"
  outline: "#797488"
  outline-variant: "#CAC3D9"
  inverse-surface: "#392E26"
  inverse-on-surface: "#FFEEE2"
  inverse-primary: "#CABEFF"
```
## Typography
Nunito (rounded) for headings, Instrument Sans for body and labels,
Spline Sans Mono with tabular-nums for money, times and counts.
```yaml
typography:
  display-lg:        { fontFamily: "Nunito", fontSize: 40px, fontWeight: 800, lineHeight: 48px, letterSpacing: -0.5px }
  display-lg-mobile: { fontFamily: "Nunito", fontSize: 30px, fontWeight: 800, lineHeight: 38px, letterSpacing: -0.25px }
  headline-lg:       { fontFamily: "Nunito", fontSize: 28px, fontWeight: 700, lineHeight: 36px }
  headline-md:       { fontFamily: "Nunito", fontSize: 22px, fontWeight: 700, lineHeight: 30px }
  title-lg:          { fontFamily: "Nunito", fontSize: 18px, fontWeight: 700, lineHeight: 26px }
  title-md:          { fontFamily: "Instrument Sans", fontSize: 16px, fontWeight: 600, lineHeight: 24px }
  body-lg:           { fontFamily: "Instrument Sans", fontSize: 16px, fontWeight: 400, lineHeight: 26px }
  body-md:           { fontFamily: "Instrument Sans", fontSize: 15px, fontWeight: 400, lineHeight: 22px }
  label-lg:          { fontFamily: "Instrument Sans", fontSize: 14px, fontWeight: 600, lineHeight: 20px }
  label-md:          { fontFamily: "Instrument Sans", fontSize: 13px, fontWeight: 500, lineHeight: 18px }
  mono-md:           { fontFamily: "Spline Sans Mono", fontSize: 14px, fontWeight: 500, lineHeight: 20px }
  mono-sm:           { fontFamily: "Spline Sans Mono", fontSize: 12px, fontWeight: 500, lineHeight: 16px }
```
## Layout and spacing
Centered 1024px container, 24px margins and gutters; single column with 16px on mobile.
Touch targets at least 44px high.
```yaml
spacing: { gutter-xs: 4px, gutter-sm: 8px, gutter-md: 16px, gutter-lg: 24px, gutter-xl: 32px, section: 48px, page-margin: 24px }
```
## Shapes and depth
Soft corners. Depth comes from surface tones and faint borders, not heavy shadows.
```yaml
rounded: { sm: 8px, DEFAULT: 12px, md: 16px, lg: 20px, xl: 28px, full: 9999px }
```
## Motion
Gentle and quick. Timeline messages fade and rise in; the active agent shows typing dots.
Respect prefers-reduced-motion.
```yaml
motion:
  state-change:  { duration: 140ms, delay: 0ms, timingFunction: ease-out }
  surface-enter: { duration: 260ms, delay: 0ms, timingFunction: "cubic-bezier(0.2, 0, 0, 1)" }
```
## Accessibility
Visible 2px primary focus ring, visible labels on all inputs, text contrast of at least 4.5:1,
and screen reader announcements for new agent messages.
## Voice
Warm, short and clear. Sentence case. Indian rupee format (₹1,50,000).
- Mastermind: "Got it! Here's how we'll tackle your event."
- Workhorse: "Schedule's ready. Working on the budget now."
- Devil's Advocate: "Heads up: we're ₹8,000 over. Let's trim it."
- Empty state: "Tell us about your event and we'll take it from there."
- Error: "That didn't work. Your details are safe, so try again."
- Success: "Your plan is checked and ready!"
Only say "checked and ready" when no serious issues remain.
Buttons: Plan my event, Download PDF, Plan another.
## Components
HTML sticker sheets live in components/. Read each before use.
- Button → @components/button.html: button-primary, button-icon, button-with-icon
- Card → @components/card.html: card-elevated, card-action, card-interactive, card-interactive-2
- Input field → @components/input-field.html: input-field-text, input-field-icon
- Table → @components/table.html: table-standard, table-interactive, table-selectable
- Tabs → @components/tabs.html: tabs-horizontal, tabs-with-icon
