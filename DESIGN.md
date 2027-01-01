---
name: Rowbook
description: A warm field notebook for tracking a temperature blanket
colors:
  action: "#58305d"
  action-hover: "#432449"
  focus: "#784181"
  danger: "#8d3043"
  paper: "#f7f4ee"
  surface: "#fffdf9"
  ink: "#2c222d"
  muted: "#675b65"
  line: "#ded6d8"
  plum: "#38253f"
  plum-light: "#e7d8e8"
  lavender: "#efe6f3"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: "3.5rem"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  date:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: "2.7rem"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  heading:
    fontFamily: "'Segoe UI', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 720
    lineHeight: 1.45
    letterSpacing: "-0.023em"
  body:
    fontFamily: "'Segoe UI', system-ui, sans-serif"
    lineHeight: 1.45
  label:
    fontFamily: "'Segoe UI', system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 680
    lineHeight: 1.45
rounded:
  strand: "2px"
  swatch: "5px"
  control: "9px"
  panel: "16px"
spacing:
  inline-gap: "8px"
  compact-panel: "16px"
  overview-gap: "18px"
  reference-gap: "26px"
  section-gap: "30px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "10px 15px"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 13px"
  month-step:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.control}"
    size: "44px"
  month-picker:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.control}"
    height: "44px"
  next-row:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "23px 26px"
  blanket-preview:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "23px 26px"
---

# Rowbook design system

## Overview

**A warm field notebook**

Rowbook keeps the next row’s date, yarn color and daily high together with the completion button. The month-by-month blanket preview sits beside that action on wide screens and directly below it on phones. The row log and yarn key form the reference section underneath.

- Warm paper and quiet ruled lines frame the reference material.
- Large serif dates make the next row easy to find.
- The dark chart gives the yarn palette room to read.

## Colors

Plum marks the primary action and frames the chart inside the light blanket preview. Lavender marks the next row, and a warm neutral marks ledger hover. Paper fills the page, and a lighter surface carries the masthead, ledger and yarn key. Use muted ink for supporting text, violet for focus outlines and berry for errors. Yarn swatches and chart stripes use the configured color for each row.

The dark theme uses plum charcoal for the page, raised ink-toned surfaces for the ledger and cards, and pale lavender for the primary action. The header’s theme button follows the device preference until the user chooses a theme, then remembers the choice on that browser. Native controls follow the active theme.

## Typography

Georgia sets the year heading and next date. Segoe UI handles section headings, controls and ledger text. Temperature readings, range labels and progress counts use tabular figures. The page heading steps from 3.5rem to 2.875rem at 800px and to 2.125rem at 600px. The next date steps down to 2.25rem at 600px.

## Layout

The page is capped at 1120px with at least 32px side gutters. The overview favors the chart column, and the reference section favors the row log. At 800px, the page caps at 660px with at least 18px gutters, the reference section stacks, and the header shows the Row Log and Yarn Key shortcuts. At 600px, stack the overview, stretch the primary action and month picker to the available width, and tighten the ledger columns. At 350px, reduce the side gutters to 12px.

## Elevation & Depth

The page stays flat. Surface colors and 1px rules define where the ledger, key and masthead begin and end. The chart uses plum and recessed tracks to frame the yarn colors.

## Shapes

Panels have gently rounded corners, with tighter corners on controls and yarn swatches. The ledger has one rounded outline and straight dividers between entries. Check and pending indicators use circles, and each chart stripe has slightly rounded ends.

## Components

- **Completion and retry buttons.** Use a filled plum button with a check icon for the next row and a bordered paper button for retry. Both have a 44px minimum height and a 150ms color transition. Keep the 2px violet focus outline visible and remove transitions under reduced motion.
- **Month navigation.** Use a native month select between two 44px arrow buttons. Disable arrows at the ends of the recorded months. The Row log heading includes a 44px shortcut to focus the next unfinished row.
- **Year picker.** Use the same native select beside the page heading when more than one year exists. At 600px it takes the full width below the heading.
- **Blanket preview.** Keep twelve labeled month columns with slots for up to 31 dates. Completed daily stripes are solid and unfinished ones use 48% opacity. Show how many recorded rows are left to catch up above the chart.
- **Row log and yarn key.** Keep labels and values aligned, with color names beside swatches. The log shows a check for completed dates, a ring for pending dates and a text label for the next date. A month with both completed and unfinished rows starts with completed rows collapsed behind a labeled toggle. Months where every recorded row has the same status open with the full list. The last completed entry exposes the Clear action when shown.

## Do's and Don'ts

- Do keep the next row’s date, yarn color, high and completion action together.
- Do use Title Case for page titles, section and column headings, and controls.
- Do pair yarn colors with names in the row details, log and key.
- Do keep one continuous ledger surface with a rule between dates.
