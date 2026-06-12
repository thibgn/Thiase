---
version: alpha
name: Thiase
description: Private, editorial, high-status member experience. Minimal white space, refined serif typography, quiet affordances.
colors:
  primary: "#0C0B09"
  secondary: "#9E9890"
  tertiary: "#9B7A3E"
  neutral: "#FFFFFF"
  ink: "#0C0B09"
  paper: "#FFFFFF"
  mist: "#F7F6F3"
  line: "#E8E5DF"
  lineStrong: "#D6D0C7"
  muted: "#9E9890"
  whisper: "#C9C3BB"
  gold: "#9B7A3E"
  goldSoft: "#D8C7A0"
  danger: "#7A2E24"
  success: "#3F5F46"
typography:
  wordmark:
    fontFamily: Playfair Display
    fontSize: 3rem
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.06em"
    fontFeature: "ital"
  h1:
    fontFamily: Playfair Display
    fontSize: 2.25rem
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "0.02em"
  h2:
    fontFamily: Playfair Display
    fontSize: 1.5rem
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: "0.02em"
  label:
    fontFamily: EB Garamond
    fontSize: 0.625rem
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0.18em"
  body:
    fontFamily: EB Garamond
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0.03em"
  body-sm:
    fontFamily: EB Garamond
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.04em"
  micro:
    fontFamily: EB Garamond
    fontSize: 0.625rem
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.10em"
rounded:
  none: 0px
  sm: 2px
  md: 6px
  lg: 14px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 64px
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 12px
  button-quiet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 10px
  input-line:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 12px
  card-private:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
  badge-rank:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.ink}"
    typography: "{typography.micro}"
    rounded: "{rounded.lg}"
    padding: 8px
---

## Overview

Thiase should feel like a private address whispered rather than an app shouting for engagement.

The current `thiase.com` identity gives us the right raw mood: white background, black italic serif wordmark, hairline dividers, small letter-spaced copy, quiet inputs, and almost no decorative UI. But the current page should be treated as **brand inspiration**, not as frontend implementation guidance. It has the vibe; it does not have the product polish.

The application must professionalize the existing direction through better layout, spacing, hierarchy, interaction states, responsive behavior, and component consistency while preserving the same restrained visual language.

Design principles:

- **Private, not promotional.** The interface should feel like access to a selective circle, not a SaaS dashboard.
- **Polished restraint.** Keep the silence and minimalism, but make every alignment, spacing unit, and interaction state intentional.
- **Editorial status.** Ranks and profile details should feel curated and written, not gamified.
- **Whitespace as luxury.** Use empty space deliberately. Do not fill every viewport just because React can.
- **Professional structure.** The frontend must use a real layout system, reusable components, responsive rules, and predictable spacing — not one-off inline styling dressed as taste.
- **Hairline structure.** Use thin rules, subtle borders, and restrained contrast instead of heavy boxes.
- **Few strong moments.** Most UI is quiet. Important actions may become dark, but only when they need commitment.

## Colors

- **Ink `#0C0B09`** — primary text, wordmark, high-emphasis actions.
- **Paper `#FFFFFF`** — default background. The brand breathes on white.
- **Mist `#F7F6F3`** — very soft surface for private cards or admin rows when pure white needs layering.
- **Line `#E8E5DF`** — hairline separators, input rules, quiet dividers.
- **Line strong `#D6D0C7`** — active borders and selected states.
- **Muted `#9E9890`** — secondary text.
- **Whisper `#C9C3BB`** — placeholder text, inactive labels, footer copy.
- **Gold `#9B7A3E`** — rare accent for rank/status details. Use sparingly; never flood the UI with gold because that is how luxury becomes hotel lobby wallpaper.
- **Gold soft `#D8C7A0`** — subtle decorative accent or rank progress line.
- **Danger `#7A2E24`** — destructive admin states.
- **Success `#3F5F46`** — approved/active states.

Accessibility note: the current website uses intentionally pale text in places. Marin wants to keep the current color direction for now despite contrast concerns. Respect the palette decision, but do not use it as an excuse for sloppy product UI. Where functional clarity is at stake, improve legibility through spacing, size, hierarchy, state design, and careful placement before changing color.

## Typography

Primary typefaces:

- **Playfair Display Italic** for wordmark, ceremonial headings, rank names, and rare editorial moments.
- **EB Garamond** for body copy, labels, forms, admin lists, and quiet interface text.

Rules:

- Use serif everywhere. Do not introduce Inter/Arial/SF Pro unless a specific dense admin table truly needs it. Even then, ask first.
- Headings should be light, italic-leaning, and spacious.
- Labels use small caps/uppercase treatment with wide letter spacing.
- Body copy should feel like a note, not onboarding boilerplate.
- Avoid large bold weights. Weight is not the Thiase language; spacing and placement are.

## Layout

The product should be mobile-first but not mobile-only.

Core layout language:

- centered narrow column for profile/member flows;
- max width around `340px–420px` for intimate profile flows;
- wider `960px–1180px` admin surfaces only when list/detail views require it;
- consistent spacing scale from tokens, not hand-tuned margins per screen;
- generous vertical spacing above and below the wordmark;
- clear page rhythm: header, section label, content, action, secondary hint;
- hairline horizontal rules for grouping;
- footer/legal text stays quiet and low-priority.

Product polish requirements:

- every screen needs a clear content container and vertical rhythm;
- form fields should align consistently across screens;
- buttons need predictable size, position, disabled/loading states, and touch targets;
- admin pages need proper empty states, loading states, filtering layout, and detail hierarchy;
- mobile layouts should not rely on fixed viewport hacks or hidden overflow tricks;
- desktop layouts should feel intentionally expanded, not like a stretched phone screen.

Screen rhythm:

1. Wordmark / small brand header.
2. Quiet section label.
3. One primary task per screen.
4. Minimal next action.

Avoid dense panels, loud cards, gradients, glassmorphism, generic dashboard sidebars, icon soup, fixed-height screens that trap content, and inline style improvisation.

## Elevation & Depth

Thiase should feel mostly flat.

Use depth through:

- whitespace;
- typography hierarchy;
- hairlines;
- slight background shifts (`paper` → `mist`);
- rare soft shadows only for overlays/modals.

Do not use heavy shadows. Nothing should feel like a startup template from 2021 trying to sell “premium”.

## Shapes

- Default radius is minimal: `2px` for buttons and inputs.
- Cards can use `14px` only when they represent a private/member surface.
- Inputs are usually underline/hairline fields, not boxed controls.
- Checkboxes and choice markers stay tiny, restrained, and almost typographic.

## Components

### Wordmark header

Use the wordmark at the top of member-facing screens:

- Playfair Display italic;
- large but not loud;
- centered;
- thin rule below;
- small tagline or contextual label below when needed.

### Buttons

Two main button modes:

- **Primary:** black/ink background with white text for committed actions such as saving, approving, or claiming.
- **Quiet:** transparent/white with hairline border for low-pressure navigation.

The existing tiny arrow button works for the landing/prototype mood, but the app should use clearer labels when users need confidence.

### Inputs

Use underline fields by default:

- no heavy boxes;
- EB Garamond text;
- pale placeholder;
- active state should slightly darken the line.

For admin editing, fields may be grouped in quiet `mist` sections when density increases.

### Choice lists

Preferences should be presented as quiet rows with:

- label;
- optional short sublabel;
- hairline row divider;
- small checkbox/selection marker.

Selected rows become more legible, not more colorful.

### Rank badge / rank section

Ranks should feel editorial:

- show current rank name with Playfair Display;
- optional short description;
- subtle hint of progression;
- weekly invitation quota as a quiet privilege line.

Do not display rank as a numeric level. `Olympe` is acceptable. `Level 4` is not. We are not running a gym app.

### Admin surfaces

Admin should remain Thiase-branded, but slightly more practical:

- list/detail pattern;
- quiet filters;
- clear status chips;
- god-mode edit affordances;
- approval queue for user-created invitations if included.

No generic left sidebar unless the product grows enough to deserve navigation. For demo, top-level tabs or simple section links are enough.

## Do's and Don'ts

Do:

- keep screens sparse;
- use serif typography consistently;
- make the profile side feel private and exclusive;
- use hairline dividers and restrained states;
- make admin actions clear even when the visuals are quiet;
- keep ranks editorial and aspirational;
- use gold rarely and deliberately.

Don't:

- copy the current `thiase.com` frontend implementation literally; keep the mood, upgrade the craft;
- turn the app into a generic SaaS dashboard;
- overuse black cards, gradients, badges, emoji, or icons;
- expose numeric levels for ranks;
- change the current color direction without explicit approval;
- make poor spacing, broken alignment, or missing states acceptable just because the visual style is minimal;
- build a full design system before the first demo needs it;
- add 12 screens because the database has 12 tables;
- confuse luxury with decoration.
