// Golden master for Day.vue (v5.1.5 baseline). Day keeps part of its state (isDisabled, isHighlighted) in watchers, so
// the matrix replays the same sequence of prop changes that the real picker produces: mount with an empty selection,
// set the check-in, then hover, then (optionally) set the check-out.
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { vi } from 'vitest'

import Day from '@/DatePicker/components/Day.vue'

const d = (y, m, day) => new Date(y, m - 1, day)
const CHECK_IN = d(2030, 1, 10)
const offset = (days) => d(2030, 1, 10 + days)
const fmt = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const periods = {
  none: [],
  nightly: [{ startAt: '2030-01-01', endAt: '2030-02-01', minimumDuration: 3, periodType: 'nightly', price: 90 }],
  saturday: [
    { startAt: '2030-01-01', endAt: '2030-02-01', minimumDuration: 1, periodType: 'weekly_by_saturday', price: 700 },
  ],
}
const halfDays = {
  none: {},
  checkIn: { [fmt(offset(3))]: { checkIn: true } },
  checkOut: { [fmt(offset(3))]: { checkOut: true } },
}
// [name, checkIn set, hover offset, checkOut offset]
const selections = [
  ['empty', false, null, null],
  ['check-in only', true, null, null],
  ['hover +0', true, 0, null],
  ['hover +2', true, 2, null],
  ['hover +5', true, 5, null],
  ['range +6', true, 6, 6],
]
const dayOffsets = [-1, 0, 1, 3, 8]
const classesOf = (wrapper) =>
  wrapper
    .find('.vhd__datepicker__month-day')
    .classes()
    .filter((c) => c)
    .sort()
    .join(' ')

const run = async ({ dayOffset, selection, minNights, period, halfDay, disabled }) => {
  const [, withCheckIn, hoverOffset, checkOutOffset] = selection
  const date = offset(dayOffset)
  const sortedPeriodDates = periods[period]
  const isWeekly = period === 'saturday'
  const minNightCount = isWeekly ? minNights * 7 : minNights
  const periodForHover = sortedPeriodDates[0] || { periodType: 'nightly', minimumDuration: minNightCount }
  const wrapper = mount(Day, {
    props: {
      activeMonthIndex: 0,
      belongsToThisMonth: true,
      checkIn: null,
      checkOut: null,
      checkIncheckOutHalfDay: halfDays[halfDay],
      date,
      hoveringDate: null,
      isOpen: true,
      minNightCount,
      nextDisabledDate: null,
      showPrice: true,
      sortedDisabledDates: disabled ? [date] : [],
      sortedPeriodDates,
      options: {
        startDate: d(2030, 1, 1),
        endDate: Infinity,
        enableCheckout: false,
        hoveringTooltip: true,
        disabledWeekDaysObject: {},
      },
    },
  })

  if (withCheckIn) {
    await wrapper.setProps({ checkIn: CHECK_IN })
  }

  if (hoverOffset !== null) {
    const hoverDate = hoverOffset === dayOffset ? date : offset(hoverOffset)

    await wrapper.setProps({
      hoveringDate: hoverDate,
      hoveringPeriod: {
        ...periodForHover,
        startAt: CHECK_IN,
        endAt: offset(minNightCount),
        nextValidDate: offset(minNightCount),
      },
      checkInPeriod: { ...periodForHover, nextValidDate: offset(minNightCount) },
    })
  }

  if (checkOutOffset !== null) {
    await wrapper.setProps({ checkOut: offset(checkOutOffset) })
  }

  await nextTick()

  const line = `${classesOf(wrapper)} | ${wrapper.find('.day').text()} | ${wrapper.find('.price-number').exists() ? wrapper.find('.price-number').text() : '-'} | tooltip:${
    wrapper.find('.vhd__datepicker__tooltip').exists() ? wrapper.find('.vhd__datepicker__tooltip').html() : '-'
  }`

  wrapper.unmount()

  return line
}

describe('Golden master: Day class matrix (v5.1.5 baseline)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2030, 0, 15, 12, 0, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps the same classes, price and tooltip for every combination', async () => {
    const lines = []

    for (const selection of selections) {
      for (const minNights of [0, 3]) {
        for (const period of Object.keys(periods)) {
          for (const halfDay of Object.keys(halfDays)) {
            for (const disabled of [false, true]) {
              for (const dayOffset of dayOffsets) {
                const key = [
                  selection[0],
                  `min${minNights}`,
                  period,
                  `half:${halfDay}`,
                  disabled ? 'disabled' : 'enabled',
                  `day${dayOffset}`,
                ].join(' ')

                lines.push(`${key} => ${await run({ dayOffset, selection, minNights, period, halfDay, disabled })}`)
              }
            }
          }
        }
      }
    }

    expect(lines.length).toBe(1080)
    expect(`\n${lines.join('\n')}\n`).toMatchSnapshot()
  }, 120000)
})
