import type { WeekPlan } from '../types'

/** Dates here are "YYYY-MM-DD" in the phone's own time zone; weeks start on Monday. */
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (day: string, n: number) => {
  const d = parse(day)
  d.setDate(d.getDate() + n)
  return iso(d)
}

/** The Monday of the week a date is in. */
export const mondayOf = (d: Date) => addDays(iso(d), -((d.getDay() + 6) % 7))

const hasMeals = (plan: WeekPlan) => plan.days.some((d) => d.enabled)

/**
 * The Monday of the week a plan is for. Weeks saved before plans had dates count from the day
 * they were made. An empty week that has passed becomes the current one.
 */
export function planWeek(plan: WeekPlan, now = new Date()): string {
  const monday = plan.weekOf ?? mondayOf(new Date(plan.createdAt))
  const current = mondayOf(now)
  return !hasMeals(plan) && monday < current ? current : monday
}

export function weekTitle(monday: string, now = new Date()): string {
  const current = mondayOf(now)
  if (monday === current) return 'This week'
  if (monday === addDays(current, 7)) return 'Next week'
  if (monday === addDays(current, -7)) return 'Last week'
  return monday > current ? 'Later week' : 'Past week'
}

const short = (day: string) => parse(day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** "Dec 21–27" or "Dec 28 – Jan 3" */
export const weekRange = (monday: string) => {
  const sunday = addDays(monday, 6)
  return monday.slice(5, 7) === sunday.slice(5, 7) ? `${short(monday)}–${parse(sunday).getDate()}` : `${short(monday)} – ${short(sunday)}`
}
export const dayOfMonth = (monday: string, index: number) => parse(addDays(monday, index)).getDate()

/** The week a new plan is most likely for: from Friday on, the next one. */
export const likelyWeek = (now = new Date()) => {
  const monday = mondayOf(now)
  return (now.getDay() + 6) % 7 >= 4 ? addDays(monday, 7) : monday
}
