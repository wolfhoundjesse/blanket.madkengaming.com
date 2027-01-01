import { serve } from 'bun'
import index from '../client/index.html'
import {
  dailyTemperatureService,
  temperatureRangeService,
  lastCompletedRowService,
} from '@/db/db'

const server = serve({
  routes: {
    // Blanket routes
    '/api/blanket': async (req: Request) => {
      const url = new URL(req.url)
      const yearParam = url.searchParams.get('year')

      if (yearParam) {
        const year = Number.parseInt(yearParam)
        if (Number.isNaN(year)) {
          return Response.json({ error: 'Invalid year parameter' }, { status: 400 })
        }
        const temperatures = await dailyTemperatureService.getByYear(year)
        return Response.json(temperatures)
      }

      // Default to current year
      const currentYear = new Date().getFullYear()
      const temperatures = await dailyTemperatureService.getByYear(currentYear)
      return Response.json(temperatures)
    },

    // Years to choose from, and the one to open first: the oldest blanket that
    // still has rows to knit, otherwise the current year.
    '/api/blanket/years': {
      async GET() {
        const currentYear = new Date().getFullYear()
        const recorded = await dailyTemperatureService.getYears()
        const years = [...new Set([...recorded, currentYear])].sort((a, b) => a - b)
        const default_year = lastCompletedRowService.getFirstUnfinishedYear() ?? currentYear
        return Response.json({ years, default_year })
      },
    },

    '/api/blanket/latest': {
      async GET() {
        const latest = await dailyTemperatureService.getLatest()
        if (!latest) {
          return Response.json({ error: 'No temperature data found' }, { status: 404 })
        }
        return Response.json(latest)
      },
    },

    // Temperature range routes
    '/api/temperature-ranges': {
      async GET() {
        const ranges = await temperatureRangeService.getAll()
        return Response.json(ranges)
      },
    },

    // Last completed row routes
    '/api/last-completed-row': {
      GET: async (req: Request) => {
        const yearParam = new URL(req.url).searchParams.get('year')
        const year = yearParam ? Number(yearParam) : new Date().getFullYear()
        if (!Number.isInteger(year)) {
          return Response.json({ error: 'Invalid year parameter' }, { status: 400 })
        }
        return Response.json(
          lastCompletedRowService.get(year) ?? { year, last_knitted_date: null },
        )
      },
      PUT: async (req: Request) => {
        const { last_knitted_date: date, year: requestedYear } = await req.json()

        if (date !== null && !(typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date))) {
          return Response.json(
            { error: 'last_knitted_date must be a YYYY-MM-DD string or null' },
            { status: 400 },
          )
        }

        // Pages opened before progress was split by year send only the date.
        // Clearing has no date to go by, so it must name the year.
        const year = requestedYear ?? (date ? Number(date.slice(0, 4)) : null)
        if (!Number.isInteger(year) || (date && Number(date.slice(0, 4)) !== year)) {
          return Response.json(
            { error: 'year is required and must match last_knitted_date' },
            { status: 400 },
          )
        }

        lastCompletedRowService.set(year, date)
        return Response.json(lastCompletedRowService.get(year))
      },
    },

    // Client-side routing
    '/': index,

    // 404 error page
    '/*': {
      async GET() {
        return new Response('<html><body><h1>404 - Page Not Found</h1></body></html>', {
          status: 404,
          headers: { 'Content-Type': 'text/html' },
        })
      },
    },
  },

  development: process.env.NODE_ENV !== 'production' && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
})

console.log(`🚀 Server running at ${server.url}`)
