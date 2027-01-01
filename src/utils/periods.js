import { dateFormater, validateDateBetweenTwoDates } from './date'

/**
 * The period (from `periodDates`, sorted) that a day belongs to. The end day of a period belongs to the next one, and
 * when several periods match the last one wins.
 */
export const findPeriodForDay = (periods, day) => {
  const formatted = dateFormater(day)
  let current = null

  periods.forEach((period) => {
    if (
      period.endAt !== formatted &&
      (period.startAt === formatted || validateDateBetweenTwoDates(period.startAt, period.endAt, day))
    ) {
      current = period
    }
  })

  return current
}
