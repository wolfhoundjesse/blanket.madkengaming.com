# Product

Rowbook tracks a temperature blanket. Each recorded daily high maps to the yarn color for that date’s row.

## Platform

Responsive web app. The main workflow must work on a phone with touch controls and without horizontal scrolling.

## Workflows

- Find the next unfinished row and read its date, high in Fahrenheit, and yarn color.
- Mark the row complete or use the row log to move the completion date to another recorded day.
- Consult the yarn key for the configured temperature ranges.

## Data and progress

The blanket shows the current year’s recorded temperatures. The last completed date marks that date and all earlier dates complete. Clearing progress removes that marker. The existing Bun API and SQLite database supply the temperatures, yarn colors, and saved progress.
