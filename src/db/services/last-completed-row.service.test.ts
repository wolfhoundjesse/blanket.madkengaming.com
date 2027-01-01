import { Database } from 'bun:sqlite'
import { beforeEach, expect, test } from 'bun:test'
import { LastCompletedRowService } from './last-completed-row.service'

let db: Database
let service: LastCompletedRowService

beforeEach(() => {
  db = new Database(':memory:', { strict: true })
  db.run(`
    CREATE TABLE progress (id INTEGER PRIMARY KEY, last_knitted_date TEXT, updated_at TEXT);
    CREATE TABLE daily_temperatures (date TEXT PRIMARY KEY, year INTEGER NOT NULL);
    INSERT INTO progress VALUES (1, '2026-10-14', '2027-01-01 01:07:56');
    INSERT INTO daily_temperatures VALUES
      ('2026-10-14', 2026), ('2026-12-31', 2026), ('2027-01-01', 2027);
  `)
  service = new LastCompletedRowService(db)
  service.init()
})

test('carries the old marker over to its own year', () => {
  expect(service.get(2026)?.last_knitted_date).toBe('2026-10-14')
  expect(service.get(2027)).toBeNull()
})

test('keeps years separate, and restarting does not undo changes', () => {
  service.set(2027, '2027-01-01')
  expect(service.get(2026)?.last_knitted_date).toBe('2026-10-14')

  service.set(2026, null)
  service.init()
  expect(service.get(2026)?.last_knitted_date).toBeNull()
  expect(service.get(2027)?.last_knitted_date).toBe('2027-01-01')
})

test('finds the oldest year with rows left', () => {
  expect(service.getFirstUnfinishedYear()).toBe(2026)
  service.set(2026, '2026-12-31')
  expect(service.getFirstUnfinishedYear()).toBe(2027)
  service.set(2027, '2027-01-01')
  expect(service.getFirstUnfinishedYear()).toBeNull()
})
