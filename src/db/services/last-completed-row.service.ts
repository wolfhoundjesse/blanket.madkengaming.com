import type { Database } from 'bun:sqlite'

export type LastCompletedRow = {
  year: number
  last_knitted_date: string | null
  updated_at: string
}

export class LastCompletedRowService {
  constructor(private db: Database) {}

  // Creates per-year progress and carries over the single marker that older
  // versions kept in `progress`. A year that already has progress is never
  // overwritten, so this is safe to run on every start.
  init(): void {
    this.db.run(`
      CREATE TABLE IF NOT EXISTS year_progress (
        year INTEGER PRIMARY KEY,
        last_knitted_date TEXT,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `)
    this.db.run(`
      INSERT OR IGNORE INTO year_progress (year, last_knitted_date, updated_at)
      SELECT CAST(substr(last_knitted_date, 1, 4) AS INTEGER), last_knitted_date, updated_at
      FROM progress
      WHERE last_knitted_date IS NOT NULL
    `)
  }

  get(year: number): LastCompletedRow | null {
    return this.db
      .query<LastCompletedRow, [number]>(
        `SELECT year, last_knitted_date, updated_at
         FROM year_progress
         WHERE year = ?`,
      )
      .get(year)
  }

  set(year: number, date: string | null): void {
    this.db
      .query(
        `INSERT INTO year_progress (year, last_knitted_date)
         VALUES (?, ?)
         ON CONFLICT (year) DO UPDATE
         SET last_knitted_date = excluded.last_knitted_date,
             updated_at = CURRENT_TIMESTAMP`,
      )
      .run(year, date)
  }

  // The oldest year that still has recorded rows to knit.
  getFirstUnfinishedYear(): number | null {
    const row = this.db
      .query<{ year: number | null }, []>(
        `SELECT MIN(t.year) AS year
         FROM daily_temperatures t
         LEFT JOIN year_progress p ON p.year = t.year
         WHERE p.last_knitted_date IS NULL OR t.date > p.last_knitted_date`,
      )
      .get()
    return row?.year ?? null
  }
}
