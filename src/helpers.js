import dayjs from './dayjs'

const ONE_DAY_MS = 24 * 60 * 60 * 1000
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

// Calendar-day key (UTC midnight of the date's Y/M/D). ISO date-only strings ("YYYY-MM-DD") are read as-is because
// `new Date()` parses them as UTC midnight, so reading local components from them would shift the day in some zones.
const toDayKey = (value) => {
  const match = typeof value === 'string' && ISO_DATE.exec(value)

  if (match) {
    return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  }

  const date = new Date(value)

  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

const helpers = {
  /**
   * Converts a Date, timestamp or date string into a Date.
   * Date-only strings (`YYYY-MM-DD`) are parsed as local midnight instead of UTC midnight,
   * which is what `new Date('YYYY-MM-DD')` does per the ECMAScript spec. Without this, those
   * strings land on the previous calendar day in time zones west of UTC.
   */
  toLocalDate(value) {
    const match = typeof value === 'string' && ISO_DATE.exec(value)

    if (match) {
      const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])]
      const date = new Date(year, month, day)

      // Reject rolled-over dates such as 2020-02-31 instead of silently moving them to March.
      return date.getMonth() === month ? date : new Date(NaN)
    }

    return new Date(value)
  },
  getNextDate(datesArray, referenceDate) {
    const now = this.toLocalDate(referenceDate)
    let closest = Infinity

    datesArray.forEach((d) => {
      const date = this.toLocalDate(d)

      if (date >= now && date < closest) {
        closest = d
      }
    })

    if (closest === Infinity) {
      return null
    }

    return closest
  },
  // Weekday names are always English keys ("saturday"), never localized labels,
  // so the i18n argument is kept only for backwards compatibility and ignored.
  nextDateByDayOfWeek(weekDay, referenceDate) {
    const newReferenceDate = this.toLocalDate(referenceDate)
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const index = days.indexOf(String(weekDay).toLowerCase())

    if (index === -1) {
      return NaN
    }

    const referenceDateDay = newReferenceDate.getDay()
    const targetDay = index <= referenceDateDay ? index + 7 : index

    return newReferenceDate.setDate(newReferenceDate.getDate() + targetDay - referenceDateDay)
  },
  nextDateByDayOfWeekArray(daysArray, referenceDate, i18n) {
    const tempArray = []

    for (let i = 0; i < daysArray.length; i++) {
      tempArray.push(new Date(this.nextDateByDayOfWeek(daysArray[i], referenceDate, i18n)))
    }

    return this.getNextDate(tempArray, referenceDate)
  },
  nextDateByDayOfWeekObject(days, referenceDate, i18n) {
    const daysArray = Object.entries(days)
      .map((e) => (e[1] ? e[0] : false))
      .filter((v) => v)

    return this.nextDateByDayOfWeekArray(daysArray, referenceDate, i18n)
  },
  countDays(start, end) {
    const firstDate = this.toLocalDate(start)
    const secondDate = this.toLocalDate(end)

    return Math.round(Math.abs((firstDate.getTime() - secondDate.getTime()) / ONE_DAY_MS))
  },
  addDays(date, quantity) {
    const result = this.toLocalDate(date)

    result.setDate(result.getDate() + quantity)

    return result
  },
  /**
   * Calendar-day difference (d2 - d1), signed. The time of day is ignored, and DST transitions (23h/25h days) do not
   * affect the result. "YYYY-MM-DD" strings are treated as calendar dates, other values as local dates.
   */
  getDayDiff(d1, d2) {
    return (toDayKey(d2) - toDayKey(d1)) / ONE_DAY_MS
  },
  getFirstDay(date, firstDayOfWeek) {
    const firstDay = this.getFirstDayOfMonth(date)
    const day = firstDay.getDay()
    let offset = 0

    if (firstDayOfWeek > 0) {
      offset = !day ? -6 : firstDayOfWeek
    }

    return new Date(firstDay.setDate(firstDay.getDate() - (day - offset)))
  },
  getFirstDayOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0)
  },
  getNextMonth(date) {
    let nextMonth

    if (date.getMonth() === 11) {
      nextMonth = new Date(date.getFullYear() + 1, 0, 1)
    } else {
      nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1)
    }

    return nextMonth
  },
  getPreviousMonth(date) {
    let prevMonth

    if (date.getMonth() === 0) {
      prevMonth = new Date(date.getFullYear() - 1, 11, 1)
    } else {
      prevMonth = new Date(date.getFullYear(), date.getMonth() - 1, 1)
    }

    return prevMonth
  },
  handleTouchStart(evt) {
    this.isTouchMove = false

    if (this.isOpen) {
      this.xDown = evt.touches[0].clientX
      this.yDown = evt.touches[0].clientY
    }
  },
  handleTouchMove(evt) {
    if (!this.xDown || !this.yDown) {
      this.isTouchMove = false

      return
    }

    this.isTouchMove = true
    this.xUp = evt.touches[0].clientX
    this.yUp = evt.touches[0].clientY
  },
  handleTouchEnd() {
    if (!this.isTouchMove) {
      return
    }

    if (!this.xDown || !this.yDown) {
      return
    }

    const xDiff = this.xDown - this.xUp
    const yDiff = this.yDown - this.yUp

    if (Math.abs(xDiff) < Math.abs(yDiff) && yDiff > 0 && !this.isPreventedMaxMonth) {
      this.renderNextMonth()
    } else {
      this.renderPreviousMonth()
    }

    this.xDown = null
    this.yDown = null
  },
  validateDateBetweenTwoDates(fromDate, toDate, givenDate) {
    const getvalidDate = (d) => {
      const formatDateAt00 = this.toLocalDate(d).setHours(0, 0, 0, 0)

      return new Date(formatDateAt00)
    }

    return getvalidDate(givenDate) <= getvalidDate(toDate) && getvalidDate(givenDate) >= getvalidDate(fromDate)
  },
  validateDateBetweenDate(fromDate, givenDate) {
    const getvalidDate = (d) => {
      return this.toLocalDate(d)
    }

    return getvalidDate(givenDate) <= getvalidDate(fromDate)
  },
  getMonthDiff(d1, d2) {
    const newD1 = this.toLocalDate(d1)
    const newD2 = this.toLocalDate(d2)
    const d1Y = newD1.getFullYear()
    const d2Y = newD2.getFullYear()
    const d1M = newD1.getMonth()
    const d2M = newD2.getMonth()

    return d2M + 12 * d2Y - (d1M + 12 * d1Y)
  },
  shortenString(arr, sLen) {
    const newArr = []

    for (let i = 0, len = arr.length; i < len; i++) {
      newArr.push(arr[i].substr(0, sLen))
    }

    return newArr
  },
  getDaysArray(start, end) {
    const arr = []
    let dt

    for (dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
      arr.push(new Date(dt))
    }

    return arr
  },
  dateFormater(date, format) {
    if (!date) {
      return ''
    }

    const f = format || 'YYYY-MM-DD'

    return dayjs(date).format(f)
  },
  pluralize(countOfDays, periodType = 'night') {
    if (periodType === 'week') {
      return countOfDays > 7 ? this.i18n.weeks : this.i18n.week
    }

    return countOfDays !== 1 ? this.i18n.nights : this.i18n.night
  },
  isDateLessOrEquals(time1, time2) {
    return new Date(time1) < new Date(time2)
  },
  compareDay(day1, day2) {
    const date1 = dayjs(this.toLocalDate(day1)).format('YYYYMMDD')
    const date2 = dayjs(this.toLocalDate(day2)).format('YYYYMMDD')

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
  },
  getIsoWeek(testDate) {
    const date = new Date(testDate)

    date.setHours(0, 0, 0, 0)

    // Thursday in current week decides the year.
    date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7))

    // January 4 is always in week 1.
    const week1 = new Date(date.getFullYear(), 0, 4)

    // Adjust to Thursday in week 1 and count number of weeks from date to week1.
    return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7)
  },
}

export default helpers
