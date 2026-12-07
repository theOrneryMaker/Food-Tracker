/**
 * Keeps Google usage inside the free tier (1,000 requests a month):
 * at most one successful load a day, and no load that would pass 900 requests this month.
 */
export interface Usage {
  month: string
  requests: number
  lastLoad: string | null
}

export const MONTHLY_LIMIT = 900

export const monthOf = (day: string) => day.slice(0, 7)

/** Usage for this month (a new month starts from zero). */
export function current(u: Usage | null, today: string): Usage {
  if (!u || u.month !== monthOf(today)) return { month: monthOf(today), requests: 0, lastLoad: u?.lastLoad ?? null }
  return u
}

/** Why a load isn't allowed right now, or null when it is. */
export function blockReason(u: Usage, today: string, perLoad: number): string | null {
  if (u.lastLoad === today) return 'Already loaded today. To stay free, the list can be loaded once a day. Try again tomorrow.'
  if (u.requests + perLoad > MONTHLY_LIMIT) {
    return `This month's free Google lookups are nearly used up (${u.requests} of ${MONTHLY_LIMIT}). Loading opens again on the 1st. Spinning still works.`
  }
  return null
}
