---
name: mobile-first-craft-ui
description: >-
  Mobile-first, responsive, anti-robotic UI/UX design system and craft workflow for Dic2nary.
  Use whenever designing, redesigning, or polishing screens, components, interactions, animations,
  typography, or responsive layouts so the app feels tactile, warm, human, and effortless on phones.
---

# Mobile-First Craft UI/UX Skill

This skill governs how we design and refine every interface in **Dic2nary** so it feels like a beloved physical notebook / scrapbook shared between two friends—never like a generic CRUD dashboard or robotic template.

## 1. Anti-Robotic Design Principles

- **Reject generic SaaS patterns**: Never default to sterile uniform card grids, monotonous gray borders, corporate dashboards, or lifeless centered boxes.
- **Tactile & editorial warmth**: Use physical metaphors subtly and tastefully—paper grain, washi-tape corners, polaroid photo frames, stamped dates, ink-like dividers, book-edge letter tabs, and organic micro-rotations (`-1.5deg` to `+2deg`) on post-its and stickers.
- **Expressive typographic contrast**: Pair a charismatic display/editorial or handwritten heading font with crisp, effortlessly readable body text and monospace phonetics/dates. Give titles real scale and presence.
- **Intentional asymmetry & rhythm**: Alternate hero moments (e.g., Polaroid Word of the Day, tactile corkboard canvas) with calm, scannable reading zones so the eye flows naturally.
- **Emotional intimacy**: Surface the *two-person* presence everywhere—handwritten-style author signatures, dual mood badges, margin doodles, and playful micro-copy written in warm Spanish.

## 2. True Mobile-First Ergonomics (375px → Desktop)

- **Start at 390×844**: Every screen must feel native and effortless with one thumb before scaling up to `md:` / `lg:`.
- **Thumb-zone priority**:
  - Place primary navigation and primary creation actions (e.g., *+ Palabra*) within comfortable lower-screen reach on mobile.
  - Use **bottom sheets** (`rounded-t-3xl`, drag handle, `pb-[env(safe-area-inset-bottom)]`) on mobile for forms, filters, and drawers; transition to centered dialogs or side drawers on `md:+`.
- **Touch target discipline**: Interactive controls must be at least `44×44px` (or `min-h-11 min-w-11`) with clear spacing so taps never misfire.
- **No cramped horizontal scroll traps**: Replace clunky multi-row letter button walls on mobile with a compact, tactile **A–Z quick-scrubber** or horizontally scrollable snap rail with clear active-letter feedback.
- **Safe areas & viewport**: Use `dvh` (`min-h-[100dvh]`) instead of `100vh` to avoid mobile browser bar jumps, and respect `env(safe-area-inset-bottom)` on fixed bottom navigation.

## 3. Tactile Micro-Interactions & Motion

- **Physical feedback**: Buttons respond with subtle tactile compression (`active:scale-[0.97]`), stickers lift with deeper shadow while dragged (`scale-105`), and cards settle smoothly.
- **Purposeful motion**: Use crisp ease-out transitions (`180ms–260ms`) for sheets, tabs, and reveals; never sluggish or distracting loops.
- **Accessibility**: Always respect `prefers-reduced-motion: reduce` and maintain strong text contrast (WCAG AA) across all light and dark (`midnight`) palettes.

## 4. Component Craft Checklist (Before Shipping Any UI Change)

1. **First impression**: Does the screen feel handcrafted and personal, or could it be mistaken for a generic boilerplate?
2. **Mobile thumb test**: Can a user browse A–Z, add a word, react, and place a sticker comfortably with one hand on a 390px phone?
3. **Visual hierarchy**: Is there one clear focal point per view, with clean spacing and zero visual clutter?
4. **Theme resilience**: Does it look equally intentional in `cream`, `matcha`, `rose`, `sunset`, and `midnight`?
5. **Responsive integrity**: Zero horizontal overflow at `375px`, `768px`, and `1280px`.
