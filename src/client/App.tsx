import './index.css'
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers3,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { DailyTemperature, TemperatureRange } from '@/models'
import { ThemeToggle } from './ThemeToggle'

type Years = { years: number[]; default_year: number }
type Progress = { last_knitted_date: string | null }
type Blanket = { temperatures: DailyTemperature[]; progress: Progress }
type SaveSource = 'next' | 'log'
type SaveError = { date: string | null; source: SaveSource }
type Month = { id: string; rows: DailyTemperature[] }
type MonthView = {
  id: string
  showCompleted?: boolean
  justCompleted?: boolean
}

const formatDay = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})
const formatMonth = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  timeZone: 'UTC',
})
const formatShortMonth = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  timeZone: 'UTC',
})

async function readJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error('Unable to load blanket data')
  return response.json()
}

function YarnSwatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="yarn-swatch"
      style={{ backgroundColor: color }}
    />
  )
}

function BlanketPreview({
  months,
  remaining,
  lastCompleted,
  year,
}: {
  months: Month[]
  remaining: number
  lastCompleted: string | null | undefined
  year: number
}) {
  return (
    <section className="blanket-preview" aria-labelledby="preview-title">
      <div className="preview-heading">
        <h2 id="preview-title">Blanket Progress</h2>
        <p>
          <strong>{remaining}</strong> {remaining === 1 ? 'row' : 'rows'} to
          catch up!
        </p>
      </div>
      <div className="blanket-chart" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => {
          const monthNumber = String(index + 1).padStart(2, '0')
          const id = year + '-' + monthNumber
          const month = months.find((entry) => entry.id === id)

          return (
            <div className="chart-month" key={id}>
              <div className="chart-strands">
                {month?.rows.map((row) => (
                  <span
                    key={row.date}
                    data-complete={!!lastCompleted && row.date <= lastCompleted}
                    style={{
                      backgroundColor: row.color_hex,
                      gridRow: Number(row.date.slice(-2)),
                    }}
                  />
                ))}
              </div>
              <span className="chart-label">
                {formatShortMonth.format(new Date(id + '-01'))}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function YarnKey() {
  const [ranges, setRanges] = useState<TemperatureRange[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    readJson<TemperatureRange[]>('/api/temperature-ranges', controller.signal)
      .then(setRanges)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })

    return () => controller.abort()
  }, [attempt])

  return (
    <aside id="yarn-key" className="yarn-key" aria-labelledby="yarn-key-title">
      <h2 id="yarn-key-title">Yarn Key</h2>
      <p>Match each day’s high to a yarn color.</p>
      {ranges ? (
        ranges.length ? (
          <ul className="palette">
            {ranges.map((range) => {
              let label = range.min_temp + '–' + range.max_temp + '°F'
              if (range.max_temp === 999) label = range.min_temp + '°F and up'
              if (range.min_temp === -999)
                label = range.max_temp + '°F and below'

              return (
                <li className="palette-row" key={range.id}>
                  <YarnSwatch color={range.color_hex} />
                  <span>{range.color_name}</span>
                  <span className="palette-range">{label}</span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p>No yarn colors are configured yet.</p>
        )
      ) : failed ? (
        <div className="section-error">
          <p>Couldn’t load the yarn key.</p>
          <button
            className="secondary-button"
            onClick={() => {
              setFailed(false)
              setAttempt((count) => count + 1)
            }}
          >
            Try Again
          </button>
        </div>
      ) : (
        <p role="status">Loading yarn colors…</p>
      )}
    </aside>
  )
}

function App() {
  const [years, setYears] = useState<number[]>([])
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [blanket, setBlanket] = useState<Blanket | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [monthView, setMonthView] = useState<MonthView>()
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<SaveError | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const savePending = useRef(false)
  const nextAction = useRef<HTMLButtonElement>(null)
  const nextHeading = useRef<HTMLHeadingElement>(null)
  const nextLogRow = useRef<HTMLButtonElement>(null)
  const completedRowsToggle = useRef<HTMLButtonElement>(null)
  const monthCompleteMessage = useRef<HTMLParagraphElement>(null)
  const logControlAfterSave = useRef<Element | null>(null)
  const focusNextAfterMonthChange = useRef(false)
  const moveFocusAfterSave = useRef(false)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      let year = selectedYear
      if (year === null) {
        const available = await readJson<Years>(
          '/api/blanket/years',
          controller.signal,
        )
        const linkedYear = Number(
          new URLSearchParams(window.location.search).get('year'),
        )
        year = available.years.includes(linkedYear)
          ? linkedYear
          : available.default_year
        setYears(available.years)
        setSelectedYear(year)
        return
      }

      const [temperatures, progress] = await Promise.all([
        readJson<DailyTemperature[]>(
          '/api/blanket?year=' + year,
          controller.signal,
        ),
        readJson<Progress>(
          '/api/last-completed-row?year=' + year,
          controller.signal,
        ),
      ])
      if (!controller.signal.aborted) setBlanket({ temperatures, progress })
    }

    load()
      .catch(() => {
        if (!controller.signal.aborted) setLoadFailed(true)
      })

    return () => controller.abort()
  }, [attempt, selectedYear])

  function changeYear(nextYear: number) {
    const url = new URL(window.location.href)
    url.searchParams.set('year', String(nextYear))
    window.history.replaceState(null, '', url)
    setBlanket(null)
    setLoadFailed(false)
    setMonthView(undefined)
    setSaveError(null)
    setAnnouncement('')
    setSelectedYear(nextYear)
  }

  async function saveProgress(date: string | null, source: SaveSource) {
    if (savePending.current) return
    savePending.current = true
    const logControl = source === 'log' ? document.activeElement : null
    setSaving(true)
    setSaveError(null)
    setAnnouncement('Saving progress.')

    try {
      const response = await fetch('/api/last-completed-row', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ last_knitted_date: date, year }),
      })

      if (!response.ok) throw new Error('Unable to save progress')

      const progress: Progress = await response.json()
      const savedDate = progress.last_knitted_date
      const lastRowOfMonth = activeMonth?.rows.at(-1)?.date
      const finishedMonth = !!(
        savedDate &&
        lastRowOfMonth &&
        savedDate >= lastRowOfMonth &&
        (!lastCompleted || lastCompleted < lastRowOfMonth)
      )

      if (activeMonth && (source === 'log' || finishedMonth)) {
        setMonthView((current) =>
          current === monthView
            ? {
                id: activeMonth.id,
                showCompleted: finishedMonth
                  ? !collapseCompleted
                  : current?.showCompleted,
                justCompleted: finishedMonth,
              }
            : current,
        )
      }

      const focusStayedInLog =
        document.activeElement === logControl ||
        (logControl &&
          !logControl.isConnected &&
          document.activeElement === document.body)
      logControlAfterSave.current = focusStayedInLog ? logControl : null
      moveFocusAfterSave.current =
        source === 'next' && document.activeElement === nextAction.current
      setBlanket((current) => current && { ...current, progress })
      setAnnouncement(
        savedDate
          ? 'Saved. Rows complete through ' +
              formatDay.format(new Date(savedDate)) +
              (finishedMonth ? '. Month complete.' : '.')
          : 'Progress cleared.',
      )
    } catch {
      setSaveError({ date, source })
      setAnnouncement('')
    } finally {
      savePending.current = false
      setSaving(false)
    }
  }

  const temperatures = blanket?.temperatures ?? []
  const year = selectedYear ?? new Date().getFullYear()
  const lastCompleted = blanket?.progress.last_knitted_date
  const next = temperatures.find(
    (row) => !lastCompleted || row.date > lastCompleted,
  )
  const completed = temperatures.filter(
    (row) => lastCompleted && row.date <= lastCompleted,
  ).length
  const monthEntries = new Map<string, DailyTemperature[]>()
  for (const row of temperatures) {
    const month = row.date.slice(0, 7)
    const rows = monthEntries.get(month)
    if (rows) rows.push(row)
    else monthEntries.set(month, [row])
  }
  const months: Month[] = Array.from(monthEntries, ([id, rows]) => ({
    id,
    rows,
  }))
  const monthId = monthView?.id || next?.date.slice(0, 7) || months.at(-1)?.id
  const monthIndex = months.findIndex((month) => month.id === monthId)
  const activeMonth = months[monthIndex]
  const monthRows = activeMonth?.rows ?? []
  const completedCount = monthRows.filter(
    (row) => lastCompleted && row.date <= lastCompleted,
  ).length
  const partwayThroughMonth =
    completedCount > 0 && completedCount < monthRows.length
  const justCompleted =
    !!monthView?.justCompleted && completedCount === monthRows.length
  const collapseCompleted =
    !monthView?.showCompleted && (partwayThroughMonth || justCompleted)
  const visibleRows = collapseCompleted
    ? monthRows.slice(justCompleted ? -1 : completedCount)
    : monthRows

  useEffect(() => {
    if (moveFocusAfterSave.current && !next) nextHeading.current?.focus()
    moveFocusAfterSave.current = false

    const logControl = logControlAfterSave.current
    if (
      logControl &&
      !logControl.isConnected &&
      document.activeElement === document.body
    ) {
      const target = nextLogRow.current ?? completedRowsToggle.current
      target?.focus()
    }
    logControlAfterSave.current = null
  }, [lastCompleted, next])

  useEffect(() => {
    if (focusNextAfterMonthChange.current) {
      focusNextAfterMonthChange.current = false
      nextLogRow.current?.focus()
    }
  }, [monthId])

  function jumpToNextRow() {
    if (!next) return

    if (nextLogRow.current) {
      nextLogRow.current.focus()
      return
    }

    focusNextAfterMonthChange.current = true
    setMonthView({ id: next.date.slice(0, 7) })
  }

  function saveFeedback(source: SaveSource) {
    if (saveError?.source !== source) return null

    return (
      <div className="save-error">
        <p role="alert">Couldn’t save your progress.</p>
        <button
          className="secondary-button"
          onClick={() => saveProgress(saveError.date, source)}
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to Blanket Tracker
      </a>
      <header className="masthead">
        <div className="page-width masthead-inner">
          <a href="#main" className="wordmark">
            <span className="brand-mark">
              <Layers3 aria-hidden="true" size={19} />
            </span>
            <span>Rowbook</span>
          </a>
          <div className="masthead-actions">
            <nav className="page-nav" aria-label="Blanket Tracker">
              {activeMonth && <a href="#row-log">Row Log</a>}
              {blanket && <a href="#yarn-key">Yarn Key</a>}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="page-width workspace" id="main" tabIndex={-1}>
        <div className="page-heading">
          <div>
            <h1>{year} Temperature Blanket</h1>
            <p>Track your rows by daily high and yarn color.</p>
          </div>
          {years.length > 1 && (
            <div className="month-picker year-picker">
              <Layers3 aria-hidden="true" size={16} />
              <select
                aria-label="Choose Blanket Year"
                value={year}
                disabled={saving}
                onChange={(event) => changeYear(Number(event.target.value))}
              >
                {years.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" size={14} />
            </div>
          )}
        </div>
        <div className="sr-only" role="status">
          {announcement}
        </div>
        {blanket ? (
          <>
            <div className="overview">
              <section className="next-row" aria-labelledby="next-row-title">
                <h2 id="next-row-title" ref={nextHeading} tabIndex={-1}>
                  {next
                    ? 'Up Next'
                    : completed
                      ? 'You’re Caught Up'
                      : 'Up Next'}
                </h2>
                {next ? (
                  <>
                    <p className="next-date">
                      <time dateTime={next.date}>
                        {formatDay.format(new Date(next.date))}
                      </time>
                    </p>
                    <div className="next-details">
                      <YarnSwatch color={next.color_hex} />
                      <span>{next.color_name}</span>
                      <span className="next-temperature">
                        {next.high_temperature}°F
                      </span>
                    </div>
                    <button
                      className="primary-button"
                      ref={nextAction}
                      aria-disabled={saving}
                      onClick={() => saveProgress(next.date, 'next')}
                    >
                      <Check aria-hidden="true" size={19} />
                      Mark Row Complete
                    </button>
                  </>
                ) : (
                  <p className="next-message">
                    {completed
                      ? 'Every recorded row is complete.'
                      : 'Your first row will appear when a daily high is available.'}
                  </p>
                )}
                {saveFeedback('next')}
              </section>
              <BlanketPreview
                months={months}
                remaining={temperatures.length - completed}
                lastCompleted={lastCompleted}
                year={year}
              />
            </div>
            <div className="reference-layout">
              <section
                id="row-log"
                className="row-log"
                aria-labelledby="row-log-title"
              >
                <div className="log-intro">
                  <div className="log-copy">
                    <div className="log-heading">
                      <h2 id="row-log-title">Row Log</h2>
                      {next && (
                        <button
                          className="jump-button"
                          type="button"
                          onClick={jumpToNextRow}
                        >
                          Jump to Next Row{' '}
                          <ArrowDown aria-hidden="true" size={14} />
                        </button>
                      )}
                    </div>
                    <p>Select a row to mark progress through that date.</p>
                  </div>
                  {activeMonth && (
                    <div className="month-controls">
                      <button
                        className="icon-button"
                        type="button"
                        aria-label="Previous Month"
                        disabled={monthIndex <= 0}
                        onClick={() =>
                          setMonthView({ id: months[monthIndex - 1]!.id })
                        }
                      >
                        <ChevronLeft aria-hidden="true" size={19} />
                      </button>
                      <div className="month-picker">
                        <CalendarDays aria-hidden="true" size={16} />
                        <select
                          aria-label="Choose Month"
                          value={activeMonth.id}
                          onChange={(event) =>
                            setMonthView({ id: event.target.value })
                          }
                        >
                          {months.map(({ id }) => (
                            <option key={id} value={id}>
                              {formatMonth.format(new Date(id + '-01'))}
                            </option>
                          ))}
                        </select>
                        <ChevronDown aria-hidden="true" size={14} />
                      </div>
                      <button
                        className="icon-button"
                        type="button"
                        aria-label="Next Month"
                        disabled={monthIndex >= months.length - 1}
                        onClick={() =>
                          setMonthView({ id: months[monthIndex + 1]!.id })
                        }
                      >
                        <ChevronRight aria-hidden="true" size={19} />
                      </button>
                    </div>
                  )}
                </div>
                {saveFeedback('log')}
                {activeMonth ? (
                  <div className="log-sheet">
                    {(partwayThroughMonth || justCompleted) && (
                      <div className="completed-rows-bar">
                        {justCompleted && (
                          <p
                            className="month-complete"
                            ref={monthCompleteMessage}
                            tabIndex={-1}
                          >
                            <Check aria-hidden="true" size={16} />
                            Month Complete
                          </p>
                        )}
                        {(partwayThroughMonth || collapseCompleted) && (
                          <button
                            aria-controls="month-rows"
                            aria-expanded={!collapseCompleted}
                            className="completed-rows-toggle"
                            onClick={() => {
                              if (justCompleted)
                                monthCompleteMessage.current?.focus()
                              setMonthView({
                                id: activeMonth.id,
                                showCompleted: collapseCompleted,
                                justCompleted,
                              })
                            }}
                            ref={completedRowsToggle}
                            type="button"
                          >
                            {justCompleted
                              ? 'Show All ' + completedCount + ' Rows'
                              : (collapseCompleted ? 'Show ' : 'Hide ') +
                                completedCount +
                                (completedCount === 1
                                  ? ' Completed Row'
                                  : ' Completed Rows')}
                            <ChevronDown aria-hidden="true" size={16} />
                          </button>
                        )}
                      </div>
                    )}
                    <div
                      className="row-grid column-headings"
                      aria-hidden="true"
                    >
                      <span>Date</span>
                      <span>High</span>
                      <span>Yarn Color</span>
                      <span>Status</span>
                    </div>
                    <ul
                      className="daily-rows"
                      id="month-rows"
                      aria-label={
                        formatMonth.format(new Date(activeMonth.id + '-01')) +
                        ' blanket rows'
                      }
                    >
                      {visibleRows.map((row) => {
                        const isComplete =
                          !!lastCompleted && row.date <= lastCompleted
                        const isLast = row.date === lastCompleted
                        const isNext = row.date === next?.date
                        const day = formatDay.format(new Date(row.date))
                        const action = isLast
                          ? 'Clear Progress'
                          : 'Mark Complete Through ' + day

                        return (
                          <li key={row.date}>
                            <button
                              className="row-grid daily-row"
                              ref={isNext ? nextLogRow : undefined}
                              type="button"
                              aria-label={
                                day +
                                ', ' +
                                row.high_temperature +
                                ' degrees Fahrenheit, ' +
                                row.color_name +
                                (isComplete
                                  ? ', complete. '
                                  : isNext
                                    ? ', next. '
                                    : '. ') +
                                action
                              }
                              aria-disabled={saving}
                              data-next={isNext || undefined}
                              onClick={() =>
                                saveProgress(isLast ? null : row.date, 'log')
                              }
                            >
                              <time dateTime={row.date}>{day}</time>
                              <span className="row-temperature">
                                {row.high_temperature}°F
                              </span>
                              <span className="row-color">
                                <YarnSwatch color={row.color_hex} />
                                {row.color_name}
                              </span>
                              {isLast ? (
                                <span className="clear-progress">Clear</span>
                              ) : isComplete ? (
                                <span className="complete-icon">
                                  <Check aria-hidden="true" size={15} />
                                </span>
                              ) : isNext ? (
                                <span className="next-label">Next</span>
                              ) : (
                                <span
                                  className="pending-icon"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ) : (
                  <p className="empty-log">
                    No daily highs have been recorded for {year}.
                  </p>
                )}
              </section>
              <YarnKey />
            </div>
          </>
        ) : loadFailed ? (
          <section className="load-panel" aria-labelledby="load-error">
            <h2 id="load-error">Couldn’t Load the Blanket</h2>
            <p>Check your connection and try again.</p>
            <button
              className="secondary-button"
              onClick={() => {
                setLoadFailed(false)
                setAttempt((count) => count + 1)
              }}
            >
              Try Again
            </button>
          </section>
        ) : (
          <div className="overview loading-overview" role="status">
            <div className="load-panel">
              <p>Loading your blanket…</p>
              <span className="skeleton" />
            </div>
            <div className="load-panel" aria-hidden="true">
              <span className="skeleton" />
            </div>
          </div>
        )}
        {activeMonth && (
          <footer className="workspace-footer">
            <a href="#main">
              Back to Top <ArrowUp aria-hidden="true" size={15} />
            </a>
          </footer>
        )}
      </main>
    </>
  )
}

export default App
