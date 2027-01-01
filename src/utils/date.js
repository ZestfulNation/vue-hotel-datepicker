import dayjs from '../dayjs'

export const ONE_DAY_MS = 24 * 60 * 60 * 1000
export const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

// Calendar-day key (UTC midnight of the date's Y/M/D). ISO date-only strings ("YYYY-MM-DD") are read as-is because
// `new Date()` parses them as UTC midnight, so reading local components from them would shift the day in some zones.
export const toDayKey = (value) => {
  const match = typeof value === 'string' && ISO_DATE.exec(value)

  if (match) {
    return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  }

  const date = new Date(value)

  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

/**
 * Converts a Date, timestamp or date string into a Date.
 * Date-only strings (`YYYY-MM-DD`) are parsed as local midnight instead of UTC midnight,
 * which is what `new Date('YYYY-MM-DD')` does per the ECMAScript spec. Without this, those
 * strings land on the previous calendar day in time zones west of UTC.
 */
export const toLocalDate = (value) => {
  const match = typeof value === 'string' && ISO_DATE.exec(value)

  if (match) {
    const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])]
    const date = new Date(year, month, day)

    // Reject rolled-over dates such as 2020-02-31 instead of silently moving them to March.
    return date.getMonth() === month ? date : new Date(NaN)
  }

  return new Date(value)
}

export const getNextDate = (datesArray, referenceDate) => {
  const now = toLocalDate(referenceDate)
  let closest = Infinity

  datesArray.forEach((d) => {
    const date = toLocalDate(d)

    if (date >= now && date < closest) {
      closest = d
    }
  })

  if (closest === Infinity) {
    return null
  }

  return closest
}

/**
 * Timestamp of the next occurrence (strictly after the reference date) of an English weekday name such as "saturday".
 * Names are always matched against the English list: the weekday names that the picker passes in are English keys,
 * never localized labels. An unknown name yields an invalid date (NaN) instead of looping forever.
 */
export const nextDateByDayOfWeek = (weekDay, referenceDate) => {
  const newReferenceDate = toLocalDate(referenceDate)
  const index = DAY_NAMES.indexOf(String(weekDay).toLowerCase())

  if (index === -1) {
    return NaN
  }

  const referenceDateDay = newReferenceDate.getDay()
  const target = index <= referenceDateDay ? index + 7 : index

  return newReferenceDate.setDate(newReferenceDate.getDate() + (target - referenceDateDay))
}

export const nextDateByDayOfWeekArray = (daysArray, referenceDate) =>
  getNextDate(
    daysArray.map((day) => new Date(nextDateByDayOfWeek(day, referenceDate))),
    referenceDate,
  )

export const nextDateByDayOfWeekObject = (days, referenceDate) =>
  nextDateByDayOfWeekArray(
    Object.entries(days)
      .filter(([, disabled]) => disabled)
      .map(([name]) => name),
    referenceDate,
  )

export const countDays = (start, end) =>
  Math.round(Math.abs((toLocalDate(start).getTime() - toLocalDate(end).getTime()) / ONE_DAY_MS))

export const addDays = (date, quantity) => {
  const result = toLocalDate(date)

  result.setDate(result.getDate() + quantity)

  return result
}

/**
 * Calendar-day difference (d2 - d1), signed. The time of day is ignored, and DST transitions (23h/25h days) do not
 * affect the result. "YYYY-MM-DD" strings are treated as calendar dates, other values as local dates.
 */
export const getDayDiff = (d1, d2) => (toDayKey(d2) - toDayKey(d1)) / ONE_DAY_MS

export const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0)

export const getFirstDay = (date, firstDayOfWeek) => {
  const firstDay = getFirstDayOfMonth(date)
  const day = firstDay.getDay()
  let offset = 0

  if (firstDayOfWeek > 0) {
    offset = !day ? -6 : firstDayOfWeek
  }

  return new Date(firstDay.setDate(firstDay.getDate() - (day - offset)))
}

// `new Date(year, month + n, 1)` rolls over the year by itself, so no December/January special case is needed.
export const getNextMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 1)

export const getPreviousMonth = (date) => new Date(date.getFullYear(), date.getMonth() - 1, 1)

const atMidnight = (value) => new Date(toLocalDate(value).setHours(0, 0, 0, 0))

export const validateDateBetweenTwoDates = (fromDate, toDate, givenDate) =>
  atMidnight(givenDate) <= atMidnight(toDate) && atMidnight(givenDate) >= atMidnight(fromDate)

export const validateDateBetweenDate = (fromDate, givenDate) => toLocalDate(givenDate) <= toLocalDate(fromDate)

export const getMonthDiff = (d1, d2) => {
  const newD1 = toLocalDate(d1)
  const newD2 = toLocalDate(d2)

  return newD2.getMonth() + 12 * newD2.getFullYear() - (newD1.getMonth() + 12 * newD1.getFullYear())
}

export const shortenString = (arr, sLen) => arr.map((item) => item.substr(0, sLen))

export const getDaysArray = (start, end) => {
  const arr = []

  for (const dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
    arr.push(new Date(dt))
  }

  return arr
}

// `locale` is the name of a dayjs locale (see utils/locale.js); without it month and weekday names come out in English.
export const dateFormater = (date, format, locale) => {
  if (!date) {
    return ''
  }

  const value = locale ? dayjs(date).locale(locale) : dayjs(date)

  return value.format(format || 'YYYY-MM-DD')
}

export const isDateLessOrEquals = (time1, time2) => new Date(time1) < new Date(time2)

const pad = (value, length) => String(value).padStart(length, '0')

// Sortable "YYYYMMDD" key of the local calendar day. Invalid dates get the same text dayjs prints for them, so the
// comparison order of invalid values stays what it was when this used dayjs(...).format('YYYYMMDD').
const dayStamp = (value) => {
  const date = toLocalDate(value)

  if (Number.isNaN(date.getTime())) {
    return 'Invalid Date'
  }

  return `${pad(date.getFullYear(), 4)}${pad(date.getMonth() + 1, 2)}${pad(date.getDate(), 2)}`
}

export const compareDay = (day1, day2) => {
  const date1 = dayStamp(day1)
  const date2 = dayStamp(day2)

  if (date1 > date2) {
    return 1
  }

  if (date1 === date2) {
    return 0
  }

  if (date1 < date2) {
    return -1
  }

  return null
}

export const getIsoWeek = (testDate) => {
  const date = new Date(testDate)

  date.setHours(0, 0, 0, 0)

  // Thursday in current week decides the year.
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7))

  // January 4 is always in week 1.
  const week1 = new Date(date.getFullYear(), 0, 4)

  // Adjust to Thursday in week 1 and count number of weeks from date to week1.
  return 1 + Math.round(((date.getTime() - week1.getTime()) / ONE_DAY_MS - 3 + ((week1.getDay() + 6) % 7)) / 7)
}
