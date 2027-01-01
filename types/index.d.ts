import type { DefineComponent, Plugin } from 'vue'

export interface HotelDatePickerI18n {
  name?: string
  format?: string
  night: string
  nights: string
  week: string
  weeks: string
  'day-names': string[]
  ordinal?: string[]
  'check-in': string
  'check-out': string
  'month-names': string[]
  /** Accessible names. Optional: English is used when missing. */
  'previous-month'?: string
  'next-month'?: string
  'clear-selection'?: string
  close?: string
  tooltip: {
    halfDayCheckIn: string
    halfDayCheckOut: string
    saturdayToSaturday: string
    sundayToSunday: string
    minimumRequiredPeriod: string
  }
}

/** Dates are given as `YYYY-MM-DD` strings. */
export interface HotelDatePickerBooking {
  checkInDate: string
  checkOutDate: string
  style?: Record<string, string | number>
  [key: string]: unknown
}

export type HotelDatePickerPeriodType = 'nightly' | 'weekly_by_saturday' | 'weekly_by_sunday'

export interface HotelDatePickerPeriod {
  startAt: string
  endAt: string
  /** Nights for `nightly`, weeks for the weekly types. */
  minimumDuration: number
  periodType: HotelDatePickerPeriodType
  price?: number | string
}

export interface HotelDatePickerWeekDays {
  sunday?: boolean
  monday?: boolean
  tuesday?: boolean
  wednesday?: boolean
  thursday?: boolean
  friday?: boolean
  saturday?: boolean
}

export interface HotelDatePickerProps {
  alwaysVisible?: boolean
  bookings?: HotelDatePickerBooking[]
  closeDatepickerOnClickOutside?: boolean
  disableCheckoutOnCheckin?: boolean
  disabledDates?: string[]
  /** Alias of `disabledWeekDays`, as a list of English day names. */
  disabledDaysOfWeek?: string[]
  disabledWeekDays?: HotelDatePickerWeekDays
  displayClearButton?: boolean
  enableCheckout?: boolean
  endDate?: Date | string | number
  endingDateValue?: Date | null
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  format?: string
  gridStyle?: boolean
  halfDay?: boolean
  hoveringTooltip?: boolean | (() => unknown)
  i18n?: HotelDatePickerI18n
  lastDateAvailable?: number | Date
  maxNights?: number | null
  minNights?: number
  /** Renders the picker. Also updated with the open state of the calendar. */
  modelValue?: boolean
  periodDates?: HotelDatePickerPeriod[]
  positionRight?: boolean
  priceDecimals?: number | null
  priceSymbol?: string
  showPrice?: boolean
  showSingleMonth?: boolean
  showWeekNumbers?: boolean
  showYear?: boolean
  singleDaySelection?: boolean
  startDate?: Date | string
  startingDateValue?: Date | null
  tooltipMessage?: string | null
  yearBeforeMonth?: boolean
}

/** Methods that can be called through a template ref. */
export interface HotelDatePickerInstance {
  showDatepicker(): void
  hideDatepicker(): void
  toggleDatepicker(): void
  clearSelection(): void
  renderNextMonth(): void
  renderPreviousMonth(): void
}

declare const HotelDatePicker: DefineComponent<HotelDatePickerProps> & Plugin

export default HotelDatePicker
