import { WeatherService } from '@/api/services/weather.service'
import { dailyTemperatureService, temperatureRangeService } from '@/db/db'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function parseDate(value: string, name: string): Date {
  if (!DATE_PATTERN.test(value)) {
    throw new Error(`${name} must use YYYY-MM-DD format`)
  }

  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || formatDate(date) !== value) {
    throw new Error(`${name} is not a valid date`)
  }

  return date
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + days)
  return result
}

function getYesterday(timezone: string): Date {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  )
  const today = parseDate(
    `${values.year}-${values.month}-${values.day}`,
    'current date',
  )
  return addDays(today, -1)
}

function getMissingRanges(
  start: Date,
  end: Date,
  recordedDates: Set<string>,
): Array<{ startDate: string; endDate: string }> {
  const ranges: Array<{ startDate: string; endDate: string }> = []
  let rangeStart: Date | null = null

  for (let date = start; date <= end; date = addDays(date, 1)) {
    if (!recordedDates.has(formatDate(date))) {
      rangeStart ??= date
      continue
    }

    if (rangeStart) {
      ranges.push({
        startDate: formatDate(rangeStart),
        endDate: formatDate(addDays(date, -1)),
      })
      rangeStart = null
    }
  }

  if (rangeStart) {
    ranges.push({ startDate: formatDate(rangeStart), endDate: formatDate(end) })
  }

  return ranges
}

async function repairMissingData() {
  const apiKey = process.env.VISUALCROSSING_API_KEY
  const latitude = process.env.LATITUDE
  const longitude = process.env.LONGITUDE
  const timezone = process.env.TIMEZONE

  if (!apiKey || !latitude || !longitude || !timezone) {
    throw new Error(
      'Required environment variables: VISUALCROSSING_API_KEY, LATITUDE, LONGITUDE, TIMEZONE',
    )
  }

  const yesterday = getYesterday(timezone)
  const start = parseDate(
    process.argv[2] ?? `${yesterday.getUTCFullYear()}-01-01`,
    'start date',
  )
  const end = parseDate(process.argv[3] ?? formatDate(yesterday), 'end date')

  if (start > end) throw new Error('Start date must not be after end date')
  if (end > yesterday) {
    throw new Error(
      `End date must not be later than yesterday (${formatDate(yesterday)})`,
    )
  }

  const recordedDates = new Set(
    (await dailyTemperatureService.getAll()).map((record) => record.date),
  )
  const missingRanges = getMissingRanges(start, end, recordedDates)

  if (missingRanges.length === 0) {
    console.log(
      `No missing dates from ${formatDate(start)} through ${formatDate(end)}.`,
    )
    return
  }

  const missingCount = missingRanges.reduce((count, range) => {
    const first = parseDate(range.startDate, 'range start')
    const last = parseDate(range.endDate, 'range end')
    return (
      count + Math.round((last.getTime() - first.getTime()) / 86_400_000) + 1
    )
  }, 0)
  console.log(
    `Found ${missingCount} missing date(s) in ${missingRanges.length} range(s).`,
  )

  const weatherService = new WeatherService()
  let inserted = 0

  for (const range of missingRanges) {
    const days = await weatherService.fetchTemperatureData({
      latitude,
      longitude,
      ...range,
      apiKey,
    })

    for (const day of days) {
      if (recordedDates.has(day.datetime)) continue

      const highTemperature = Math.round(day.tempmax)
      const color =
        await temperatureRangeService.getColorForTemperature(highTemperature)
      const success = await dailyTemperatureService.insert({
        date: day.datetime,
        high_temperature: highTemperature,
        color_name: color.color_name,
        color_hex: color.color_hex,
        year: Number.parseInt(day.datetime.slice(0, 4), 10),
      })

      if (success) {
        inserted++
        recordedDates.add(day.datetime)
        console.log(
          `Inserted ${day.datetime}: ${highTemperature}°F → ${color.color_name}`,
        )
      }
    }
  }

  const stillMissing = getMissingRanges(start, end, recordedDates)
  if (stillMissing.length > 0) {
    throw new Error(
      `Weather API did not return all requested dates: ${stillMissing
        .map((range) => `${range.startDate}..${range.endDate}`)
        .join(', ')}`,
    )
  }

  console.log(`Repair complete. Inserted ${inserted} record(s).`)
}

try {
  await repairMissingData()
} catch (error) {
  console.error('Unable to repair missing temperature data:', error)
  process.exit(1)
}
