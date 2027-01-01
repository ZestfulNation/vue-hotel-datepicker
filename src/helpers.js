import {
  addDays,
  compareDay,
  countDays,
  dateFormater,
  getDayDiff,
  getDaysArray,
  getFirstDay,
  getFirstDayOfMonth,
  getIsoWeek,
  getMonthDiff,
  getNextDate,
  getNextMonth,
  getPreviousMonth,
  isDateLessOrEquals,
  nextDateByDayOfWeek,
  nextDateByDayOfWeekArray,
  nextDateByDayOfWeekObject,
  shortenString,
  toLocalDate,
  validateDateBetweenDate,
  validateDateBetweenTwoDates,
} from './utils/date'

/**
 * Backwards-compatible helper object that the components spread into their `methods`.
 * The date logic lives in `utils/date.js` as pure functions; this object only keeps the names that the components
 * (and their tests) reach through `this`, plus the few helpers that need component state (`i18n`, touch position).
 */
const helpers = {
  addDays,
  compareDay,
  countDays,
  dateFormater,
  getDayDiff,
  getDaysArray,
  getFirstDay,
  getFirstDayOfMonth,
  getIsoWeek,
  getMonthDiff,
  getNextDate,
  getNextMonth,
  getPreviousMonth,
  isDateLessOrEquals,
  nextDateByDayOfWeek,
  nextDateByDayOfWeekArray,
  nextDateByDayOfWeekObject,
  shortenString,
  toLocalDate,
  validateDateBetweenDate,
  validateDateBetweenTwoDates,
  handleTouchStart(evt) {
    this.isTouchMove = false

    if (!this.isDesktop && this.isOpen) {
      this.xDown = evt.touches[0].clientX
      this.yDown = evt.touches[0].clientY
    }
  },
  handleTouchMove(evt) {
    if (this.isDesktop || !this.xDown || !this.yDown) {
      this.isTouchMove = false

      return
    }

    this.isTouchMove = true
    this.xUp = evt.touches[0].clientX
    this.yUp = evt.touches[0].clientY
  },
  handleTouchEnd() {
    if (this.isDesktop || !this.isTouchMove) {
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
  pluralize(countOfDays, periodType = 'night') {
    if (periodType === 'week') {
      return countOfDays > 7 ? this.i18n.weeks : this.i18n.week
    }

    return countOfDays !== 1 ? this.i18n.nights : this.i18n.night
  },
}

export default helpers
