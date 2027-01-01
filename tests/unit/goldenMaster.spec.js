// Golden master for the v6 refactor. The snapshots in __snapshots__ were generated from v5.1.5 and must not change
// during the refactor unless a change is explicitly approved. Every scenario drives the component through its own
// public flow (props, clicks, hovers) and stores the rendered DOM plus the events it emitted.
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { vi } from 'vitest'

import Datepicker from '@/DatePicker/HotelDatePicker.vue'
import es from '@/assets/i18n/es'

const d = (y, m, day) => new Date(y, m - 1, day)
const START = d(2030, 1, 1)

const serialize = (value) => {
  if (value instanceof Date) {
    return `Date(${value.getFullYear()}-${value.getMonth() + 1}-${value.getDate()})`
  }

  if (Array.isArray(value)) {
    return value.map(serialize)
  }

  if (value && typeof value === 'object') {
    // DOM events and other non-plain objects are reduced to their type name.
    if (Object.getPrototypeOf(value) !== Object.prototype) {
      return `[${value.constructor.name}]`
    }

    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, serialize(v)]))
  }

  return value
}

const summarizeEvents = (wrapper) =>
  Object.fromEntries(
    Object.entries(wrapper.emitted())
      .filter(([name]) => !['handle-checkin-checkout-half-day', 'handleCheckinCheckoutHalfDay'].includes(name))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, calls]) => [name, calls.map((args) => serialize(args))]),
  )
// Compact markup, one calendar day per line, so the snapshot stays small and its diffs stay readable.
const compactHtml = (wrapper) =>
  wrapper.element.outerHTML
    .replace(/<div class="vhd__square"/g, '\n<div class="vhd__square"')
    .replace(/<div class="vhd__datepicker__month"/g, '\n\n<div class="vhd__datepicker__month"')

// The real picker always passes the very same Date object that a Day renders (several comparisons use identity), so the
// helpers resolve the calendar date to the object stored in `months` before clicking or hovering.
const dayOf = (wrapper, date) => {
  const ymd = (x) => `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`

  for (const month of wrapper.vm.months) {
    const found = month.days.find((day) => day.belongsToThisMonth && ymd(day.date) === ymd(date))

    if (found) {
      return found.date
    }
  }

  return date
}

const click = async (wrapper, target) => {
  const date = dayOf(wrapper, target)
  const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`

  wrapper.vm.handleDayClick({}, date, formatted, false)
  await nextTick()
}

const hover = async (wrapper, target) => {
  wrapper.vm.enterDay({}, { date: dayOf(wrapper, target), belongsToThisMonth: true })
  await nextTick()
}

const open = async (wrapper) => {
  wrapper.vm.isOpen = true
  await nextTick()
}

// Each scenario: [name, props, width, steps(wrapper) run after mounting and opening]
const scenarios = [
  ['closed by default', {}, 1024, null, false],
  ['open default', {}, 1024],
  ['always visible', { alwaysVisible: true }, 1024, null, false],
  ['single month', { showSingleMonth: true }, 1024],
  ['mobile', {}, 400],
  ['tablet', {}, 600],
  ['first day of week monday', { firstDayOfWeek: 1 }, 1024],
  ['week numbers', { showWeekNumbers: true }, 1024],
  ['hide year', { showYear: false }, 1024],
  ['year before month', { yearBeforeMonth: true }, 1024],
  ['grid style off', { gridStyle: false }, 1024],
  ['position right', { positionRight: true }, 1024],
  [
    'prices nightly and weekly',
    {
      showPrice: true,
      priceSymbol: '$',
      priceDecimals: 2,
      periodDates: [
        { startAt: '2030-01-01', endAt: '2030-01-15', minimumDuration: 2, periodType: 'nightly', price: 100 },
        {
          startAt: '2030-01-15',
          endAt: '2030-02-28',
          minimumDuration: 1,
          periodType: 'weekly_by_saturday',
          price: 700,
        },
      ],
    },
    1024,
  ],
  ['disabled dates with half day', { disabledDates: ['2030-01-10', '2030-01-11', '2030-01-12', '2030-01-20'] }, 1024],
  [
    'disabled dates without half day',
    { halfDay: false, disabledDates: ['2030-01-10', '2030-01-11', '2030-01-12', '2030-01-20'] },
    1024,
  ],
  ['deprecated disabledDaysOfWeek', { disabledDaysOfWeek: ['Saturday', 'sunday'] }, 1024],
  ['disabledWeekDays', { disabledWeekDays: { monday: true, friday: true } }, 1024],
  [
    'min nights after check-in',
    { minNights: 3 },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
    },
  ],
  [
    'min nights hover inside minimum',
    { minNights: 3 },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      await hover(w, d(2030, 1, 9))
    },
  ],
  [
    'min nights hover after minimum',
    { minNights: 3 },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      await hover(w, d(2030, 1, 14))
    },
  ],
  [
    'range selected',
    { minNights: 2 },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      await hover(w, d(2030, 1, 12))
      await click(w, d(2030, 1, 12))
    },
  ],
  [
    'max nights after check-in',
    { maxNights: 5 },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      await hover(w, d(2030, 1, 10))
    },
  ],
  [
    'single day selection',
    { singleDaySelection: true },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 9))
    },
  ],
  [
    'enable checkout over disabled dates',
    { enableCheckout: true, disabledDates: ['2030-01-14', '2030-01-15'] },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 10))
      await hover(w, d(2030, 1, 18))
    },
  ],
  ['last date available', { lastDateAvailable: d(2030, 2, 10) }, 1024],
  ['end date', { endDate: d(2030, 2, 10) }, 1024],
  [
    'bookings',
    {
      bookings: [
        { checkInDate: '2030-01-05', checkOutDate: '2030-01-09', style: { backgroundColor: 'red' } },
        { checkInDate: '2030-01-09', checkOutDate: '2030-01-14', style: { backgroundColor: 'blue' } },
        { checkInDate: '2030-01-20', checkOutDate: '2030-01-25', style: { backgroundColor: 'green' } },
      ],
    },
    1024,
  ],
  [
    'bookings after check-in',
    {
      bookings: [
        { checkInDate: '2030-01-12', checkOutDate: '2030-01-16', style: { backgroundColor: 'red' } },
        { checkInDate: '2030-01-22', checkOutDate: '2030-01-26', style: { backgroundColor: 'blue' } },
      ],
    },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      await hover(w, d(2030, 1, 11))
    },
  ],
  [
    'nightly period click',
    {
      startDate: '2030-01-01',
      periodDates: [{ startAt: '2030-01-05', endAt: '2030-02-05', minimumDuration: 4, periodType: 'nightly' }],
    },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 10))
      await hover(w, d(2030, 1, 12))
    },
  ],
  [
    'weekly by saturday',
    {
      periodDates: [
        { startAt: '2030-01-01', endAt: '2030-03-01', minimumDuration: 1, periodType: 'weekly_by_saturday' },
      ],
    },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 5))
      await hover(w, d(2030, 1, 12))
    },
  ],
  [
    'weekly by sunday, two weeks',
    {
      periodDates: [{ startAt: '2030-01-01', endAt: '2030-03-01', minimumDuration: 2, periodType: 'weekly_by_sunday' }],
    },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 6))
      await hover(w, d(2030, 1, 13))
      await hover(w, d(2030, 1, 20))
    },
  ],
  [
    'consecutive periods',
    {
      periodDates: [
        { startAt: '2030-01-01', endAt: '2030-01-15', minimumDuration: 3, periodType: 'nightly' },
        { startAt: '2030-01-15', endAt: '2030-02-15', minimumDuration: 5, periodType: 'nightly' },
      ],
    },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 12))
    },
  ],
  [
    'custom tooltip message on hover',
    { tooltipMessage: 'Custom <br/> message' },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      await hover(w, d(2030, 1, 11))
    },
  ],
  [
    'hovering tooltip disabled',
    { hoveringTooltip: false },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      await hover(w, d(2030, 1, 11))
    },
  ],
  ['spanish i18n', { i18n: es }, 1024],
  ['starting and ending values', { startingDateValue: d(2030, 1, 8), endingDateValue: d(2030, 1, 12) }, 1024],
  [
    'disable checkout on check-in',
    { disableCheckoutOnCheckin: true },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
    },
  ],
  [
    'clear button hidden',
    { displayClearButton: false },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
    },
  ],
  [
    'clear selection',
    {},
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      w.vm.clearSelection()
      await nextTick()
    },
  ],
  [
    'string dates',
    { startDate: '2030-01-01', endDate: '2030-04-30', disabledDates: ['2030-01-10', '2030-01-11'] },
    1024,
  ],
  [
    'hover before check-in',
    { minNights: 2 },
    1024,
    async (w) => {
      await click(w, d(2030, 1, 8))
      await hover(w, d(2030, 1, 3))
    },
  ],
  [
    'start date in the future with check-in in a later month',
    { startDate: d(2030, 1, 1), startingDateValue: d(2030, 4, 10) },
    1024,
  ],
]

describe('Golden master (v5.1.5 baseline)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2030, 0, 15, 12, 0, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
    document.body.style.overflow = ''
    window.innerWidth = 1024
  })

  scenarios.forEach(([name, props, width, steps, shouldOpen = true]) => {
    it(`renders: ${name}`, async () => {
      window.innerWidth = width

      const wrapper = mount(Datepicker, {
        attachTo: document.body,
        slots: { content: '<p class="slot-content">slot</p>' },
        props: { modelValue: true, startDate: START, ...props },
      })

      await nextTick()

      if (shouldOpen) {
        await open(wrapper)
      }

      if (steps) {
        await steps(wrapper)
      }

      expect(compactHtml(wrapper)).toMatchSnapshot('html')
      expect(summarizeEvents(wrapper)).toMatchSnapshot('events')
      wrapper.unmount()
    })
  })
})
