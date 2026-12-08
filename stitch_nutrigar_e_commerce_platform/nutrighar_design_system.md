---
name: "Nutrighar — Homemade Pantry Design System"
description: "Warm, trustworthy artisanal e-commerce design system for Nutrighar's homemade dry fruit laddus, stone-ground peanut butter, pure spices, chyawanprash, and protein blends."
---

## Overview

Nutrighar blends Kapiva's crisp, high-trust Indian wellness D2C aesthetic with homemade kitchen authenticity. Pure white (`#FFFFFF`) canvases, soft olive-sage tint containers (`#F2F6EC`), olive-moss primary actions (`#4A661B`), and bold charcoal-black brand badges (`#111111`) paired with geometric **Jost** typography create an effortless, modern shopping and admin experience.

## Colors

The palette pairs **Olive Moss Green** (`#4A661B`) for primary CTAs and active states with **Pure White** (`#FFFFFF`) backgrounds, **Soft Sage Tint** (`#F2F6EC`) concern chips and highlights, and **Charcoal Black** (`#111111`) for brand badges and crisp headings.

```yaml
colors:
  turmeric: "#B45309"
  leaf: "#4A661B"
  light:
    primary: "#4A661B"
    on-primary: "#FFFFFF"
    primary-container: "#3B5215"
    on-primary-container: "#E9F2DA"
    secondary: "#1B3B2B"
    on-secondary: "#FFFFFF"
    secondary-container: "#E9F2DA"
    on-secondary-container: "#1B3B2B"
    tertiary: "#9B4500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEDE5"
    on-tertiary-container: "#532200"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFFFFF"
    on-background: "#111111"
    surface: "#FFFFFF"
    surface-dim: "#EBEBEB"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F7F8F5"
    surface-container: "#F2F6EC"
    surface-container-high: "#E9F0DF"
    surface-container-highest: "#DFE7D3"
    on-surface: "#111111"
    surface-variant: "#EBEBEB"
    on-surface-variant: "#525252"
    outline: "#737373"
    outline-variant: "#D4D8CE"
    inverse-surface: "#111111"
    inverse-on-surface: "#FFFFFF"
    inverse-primary: "#B8D487"
  dark:
    primary: "#B8D487"
    on-primary: "#23330A"
    primary-container: "#3B5215"
    on-primary-container: "#E9F2DA"
    secondary: "#9CD3AA"
    on-secondary: "#00391C"
    secondary-container: "#1F5333"
    on-secondary-container: "#C6FED3"
    tertiary: "#FFB68E"
    on-tertiary: "#532200"
    tertiary-container: "#5A2500"
    on-tertiary-container: "#FFDBCA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111310"
    on-background: "#E5E7E1"
    surface: "#111310"
    surface-dim: "#111310"
    surface-bright: "#363A34"
    surface-container-lowest: "#0C0E0B"
    surface-container-low: "#191C17"
    surface-container: "#1E221C"
    surface-container-high: "#282C26"
    surface-container-highest: "#333830"
    on-surface: "#E5E7E1"
    surface-variant: "#42473E"
    on-surface-variant: "#C2C7BC"
    outline: "#8C9187"
    outline-variant: "#42473E"
    inverse-surface: "#E5E7E1"
    inverse-on-surface: "#191C17"
    inverse-primary: "#4A661B"
```

## Typography

**Jost** (clean geometric sans-serif matching Kapiva's storefront) drives both bold display headlines and legible UI body copy, paired with **Source Code Pro** for order IDs, SKUs, and OTP digits.

```yaml
typography:
  display-lg:
    fontFamily: "Jost"
    fontSize: 42px
    fontWeight: 600
    lineHeight: 50px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Jost"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Jost"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Jost"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Jost"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Jost"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Jost"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Jost"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Jost"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Jost"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Jost"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a **Fixed-Max-Width 12-Column Grid** (`max-w-7xl` / `1280px`) with `24px` gutters and `32px` page margins. A strict `8px` spacing scale keeps cards, form fields, and admin tables aligned on a calm, airy rhythm.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`surface` → `surface-container-low` → `surface-container-lowest`) paired with subtle `1px` warm borders (`outline-variant`) and soft ambient shadows on elevated cards and modals (`0 8px 24px -4px rgba(48, 17, 2, 0.08)`). Avoid harsh drop shadows or heavy black outlines.

## Shapes

Generous `20px` (`rounded-xl`) outer containers and `12px` (`rounded-md`) nested cards, inputs, and buttons give the interface a warm, approachable feel without looking toy-like. Status pills and quantity steppers use `9999px` (`rounded-full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel calm and tactile. Button hover and state transitions resolve in `120ms`, while drawers, tabs, and modal surfaces enter over `220ms` with smooth deceleration. Only `transform`, `opacity`, and color properties animate.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, honest, and reassuring—like a nutritionist-founder speaking from a clean home kitchen. Avoid corporate jargon or exaggerated hype.
- **Capitalisation:** Sentence case for all buttons, form labels, and table headers; Title Case for product names and brand headlines.
- **Currency & Units:** Indian Rupees (`₹`) with `tabular-nums`, weights in `g` or `kg` (e.g., `500g`, `340g`), and concise purity tags (`No Refined Sugar`, `Small Batch`).
- **Action labels:** Clear verb-first phrases (`Send OTP`, `Proceed to Checkout`, `Pay ₹1,289`, `Update Stock`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
