# Product

Rowbook tracks a temperature blanket. Each recorded daily high maps to the yarn color for that date’s row.

## Platform

Responsive web app. The main workflow must work on a phone with touch controls and without horizontal scrolling.

## Workflows

- Find the next unfinished row and read its date, high in Fahrenheit, and yarn color.
- Mark the row complete or use the row log to move the completion date to another recorded day.
- Consult the yarn key for the configured temperature ranges.

## Data and progress

Each calendar year is its own blanket with its own progress. The app opens the oldest year that still has rows to knit, or the current year when everything is complete, and a year picker appears once there is more than one. The last completed date marks that date and all earlier dates in the same year complete. Clearing progress removes that marker. The existing Bun API and SQLite database supply the temperatures, yarn colors, and saved progress.
