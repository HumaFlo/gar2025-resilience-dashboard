---
name: GAR 2025 Resilience Pays
description: An evidence-first policy dashboard for understanding disaster-loss systems and choosing resilience action.
colors:
  evidence-paper: "#f7f5ef"
  evidence-sheet: "#fffdf8"
  evidence-wash: "#eee9df"
  evidence-ink: "#1c211f"
  evidence-muted: "#6c665d"
  evidence-rule: "#d2cabd"
  signal-red: "#c9362b"
  signal-on-red: "#fffdf8"
  viz-ramp-1: "#eee0d8"
  viz-ramp-2: "#e2b9aa"
  viz-ramp-3: "#d28a72"
  viz-ramp-4: "#b9583f"
  viz-ramp-5: "#962f1f"
  viz-ramp-6: "#6e1b13"
  viz-land: "#e7e0d4"
  viz-border: "#bdb4a7"
  viz-muted: "#b9a99b"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(2.5rem, 1.2rem + 4.4vw, 4.75rem)"
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(2rem, 1.4rem + 2vw, 3rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  data:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
spacing:
  tight: "0.5rem"
  control: "0.75rem"
  standard: "1rem"
  group: "1.5rem"
  section: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.signal-red}"
    textColor: "{colors.signal-on-red}"
    padding: "0.6rem 1.4rem"
    height: "3rem"
  spiral-selector:
    backgroundColor: "{colors.evidence-paper}"
    textColor: "{colors.evidence-ink}"
    padding: "0.9rem"
  spiral-selector-active:
    backgroundColor: "{colors.signal-red}"
    textColor: "{colors.signal-on-red}"
    padding: "0.9rem"
---

# Design System: GAR 2025 Resilience Pays

## Overview

**Creative North Star: "The Evidence System Map"**

The interface reads as an analytical policy workbench built from warm paper, dark evidence rules, and a single red state signal. Editorial serif headings give the report weight; Inter and mono numerals keep controls, prose, tables, and comparisons operational.

The chapter reader replaces endless accumulation with one working evidence view at a time. Relationships are diagrammed only where the report states them, and every consequential visual has a readable alternative. The system is dense where comparison requires it and spacious around chapter transitions.

**Key Characteristics:**
- Evidence before decoration.
- One connected system per chapter, with selection and explanation kept in view.
- Flat surfaces divided by rules; no ornamental cards or decorative shadows.
- Red means current action, selected state, warning, or causal emphasis—not atmosphere.
- Chapter content remains keyboard, touch, and screen-reader operable.

**Dataviz references:** [Chord diagram gallery](https://www.dataviz-inspiration.com/chordDiagram), [Sankey gallery](https://www.dataviz-inspiration.com/sankey), [Choropleth gallery](https://www.dataviz-inspiration.com/choropleth), and [Heatmap gallery](https://www.dataviz-inspiration.com/heatmap). Specific references are the phone-brand chord, “Migrants’ searches and realities,” the customized-legend European choropleth, and the AU–EU relation heatmap. They guide relationship emphasis, direct labeling, sequential color, and quantified table tint; no gallery assets or wording are copied.

## Colors

Use a restrained warm-neutral palette with one signal red. Full-red fields are reserved for primary actions and selected states.

### Primary

- **Signal Red** (`{colors.signal-red}`): current navigation, selected system nodes, primary actions, and the most important warning marks.
- **Visualization Ramp** (`{colors.viz-ramp-1}` through `{colors.viz-ramp-6}`): a single sequential warm-red scale for map intensity, flow weight, ranked values, quantitative chart fills, and semantically valid table cells.

### Neutral

- **Evidence Paper** (`{colors.evidence-paper}`): the main reading field.
- **Evidence Sheet** (`{colors.evidence-sheet}`): diagrams, tables, controls, and inline detail panels.
- **Evidence Wash** (`{colors.evidence-wash}`): hover, grouped, and selected-but-secondary surfaces.
- **Evidence Ink** (`{colors.evidence-ink}`): headings, body text, rules, and structural diagram lines.
- **Evidence Muted** (`{colors.evidence-muted}`): supporting prose and inactive metadata.
- **Evidence Rule** (`{colors.evidence-rule}`): dividers and table/grid structure.
- **Map Land** (`{colors.viz-land}`), **Map Border** (`{colors.viz-border}`), and **Viz Muted** (`{colors.viz-muted}`): unmatched geography, chart borders, and de-emphasized relationships.

**The One Signal Rule.** Red earns its place through state or report significance. It does not decorate empty surfaces.

## Typography

**Display Font:** Newsreader with Georgia fallback  
**Body Font:** Inter with Helvetica Neue/Arial fallback  
**Data Font:** IBM Plex Mono with system monospace fallback

Newsreader carries report-scale headlines and system-node titles. Inter carries navigation, controls, copy, tables, and explanatory UI. Mono is limited to measurements, ordering, and aligned numeric values.

### Hierarchy

- **Display** (500, fluid 2.5–4.75rem, 0.98 line-height): opening claim.
- **Title** (500, fluid 2–3rem, 1.08): atlas statement, chapter and major evidence-section headings.
- **Body** (400, 1.0625rem, 1.55): explanatory prose, capped by a readable measure.
- **Data** (400–600, 0.875rem): values, rankings, ordered nodes, and numeric alignment.

**The Working Type Rule.** Display lettering carries meaning; controls, tables, and labels stay operational in the body face.

## Layout

The main container is capped at 76rem and centered with responsive gutters. Chapter pages keep one working view visible while the chapter rail and previous/next controls provide wayfinding. Data-heavy sections use 7/5 or equal-column grids, collapsing to one column at 64rem. Headline figures and atlas summaries retain a two-column comparison at phone widths where space permits. On wide screens, the hero headline aligns with the upper loss figure. The loss figures sit to the left just above and below the vector iceberg's dashed waterline, on a transparent background with the explanatory caption below.

Across the dashboard, horizontal bar charts use live, transparent elements with closely spaced square-edged bars, label guides, a dotted zero line and the existing rust and signal-red palette. A faint tint continues each bar to its value, without changing the filled length. Each bar represents one reported value rather than inventing the reference's stacked segments; benchmark markers retain their own labels and meaning. Long labels and values reflow above their bars when space is limited. In Chapter 4, the two charts stack to the left of the top-aligned hazard table; the charts and table form a single reading order on narrower screens.

The Chapter 6 operating system uses a five/seven cycle-to-detail split. Three circular petals and curved connecting lines form a compact feedback cycle, showing how repeated response leaves risk creation unchecked. Selecting a petal emphasizes it while the other two remain legible. On narrow screens the cycle stacks above the detail and keeps a minimum readable size. Long tables scroll inside their own bounded region; the page itself does not overflow.

Spacing follows a 0.5rem base rhythm, with larger separation at chapter boundaries and tighter grouping around controls and captions.

## Elevation & Depth

The system is flat by default. Borders, tonal layers, selected color, and position communicate hierarchy. Shadows are not part of the established language.

**The Flat Evidence Rule.** Diagram depth comes from topology and state, never from floating cards or ambient shadow.

## Shapes

Forms are square-edged or near-square. Charts, detail panels, selectors, inputs, and navigation use 0–2px borders without rounded-card treatment. The Chapter 6 cycle uses three circular interactive petals.

## Components

### Buttons

Primary actions use Signal Red with Evidence Sheet text, a 3rem minimum height, and restrained 150–180ms transform feedback. Focus is an immediate 3px red outline.

### Navigation

The sticky mast aligns its brand block and route tabs above the horizontally scrollable chapter rail. Current routes and chapters use the same red-backed, white-text state; previous/next chapter links echo it with directional arrows. The full-report link uses an uppercase label on a light-grey fill, wrapping within its touch target when needed on narrow phones. The rail keeps the active chapter in view, and anchor offsets follow the mast's actual height so headings and action areas are not obscured.

### Inputs

The atlas search field uses an Evidence Sheet fill, dark 1px border, no radius, and a red focus ring. Labels remain in Inter.

### Chapter 6 System Selector

Three petals represent the report's three spirals and the loop 1 → 2 → 3 → 1. Click, touch, Enter, Space, or arrow-key movement selects one petal while the others recede. Selection updates one persistent detail region containing Mechanism, Visible consequence, and Resilience response.

The diagram states the causal thesis rather than repeating a chart legend. Each petal carries its full spiral name at both desktop and narrow widths.

### Tables and Registers

Tables use ruled rows, pinned identity where needed, restrained hover, and explicit data labels. Long supporting registers can collapse into native disclosures when the primary interaction already communicates the system.

## Do's and Don'ts

### Do:
- **Do** preserve exact evidence, source language, and stated causal relationships.
- **Do** provide a textual or tabular alternative for every statistical visual.
- **Do** make selection state visible, keyboard reachable, and reflected in `aria-pressed`.
- **Do** keep an active chapter, map selection, or detail panel on screen as the next working state.

### Don't:
- **Don't** turn evidence into decorative dashboard cards or unrelated graph motifs.
- **Don't** add soft shadows, gradients, or glass to imply depth.
- **Don't** use the accent on inactive material without a semantic state.
- **Don't** duplicate the same long explanation in equal visual weight beside its interactive replacement.
