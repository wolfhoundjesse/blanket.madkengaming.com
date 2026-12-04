# Missing temperature data repair

Run the repair command from the project root after loading the production environment variables:

```bash
bun run repair-data
```

By default, it checks every date from January 1 of the current year through yesterday in the configured `TIMEZONE`. It fetches only missing dates, maps each high temperature to the configured color, and inserts the resulting rows. Existing rows are never overwritten, so the command is safe to rerun.

To inspect a smaller period, pass inclusive start and end dates:

```bash
bun run repair-data 2026-06-01 2026-06-30
```

The command requires `VISUALCROSSING_API_KEY`, `LATITUDE`, `LONGITUDE`, and `TIMEZONE`. It uses the same `db.sqlite` path as the application, so run it with the project root as the working directory and back up the production database before the first repair.

## Deferred follow-ups

- Schedule this same command as a periodic cron job so historical gaps heal automatically.
- Add an authenticated application action/button that invokes the repair operation and reports its result.

Both follow-ups should reuse the repair logic rather than implementing separate gap-detection behavior. They are intentionally not part of the initial manual repair tool.
