import { expect } from 'chai'
import { mount } from '@vue/test-utils'
import Helpers from '@/helpers'
import HotelDatePicker from '@/DatePicker/HotelDatePicker.vue'

// Regression tests for https://github.com/ZestfulNation/vue-hotel-datepicker/issues/351
// The timezone is pinned per block (Node re-reads process.env.TZ on assignment), so the DST paths are exercised
// regardless of the timezone of the machine or CI runner.
const ZONES = {
  'America/New_York': { springForward: [2026, 2, 8], fallBack: [2026, 10, 1] },
  'Europe/Madrid': { springForward: [2026, 2, 29], fallBack: [2026, 9, 25] },
  'Australia/Sydney': { springForward: [2026, 9, 4], fallBack: [2026, 3, 5] },
  'Atlantic/Azores': { springForward: [2026, 2, 29], fallBack: [2026, 9, 25] },
}
const addCalendarDay = ([y, m, d]) => new Date(y, m, d + 1)

describe.each(Object.keys(ZONES))('Calendar-day difference in %s', (zone) => {
  const originalTZ = process.env.TZ

  beforeAll(() => {
    process.env.TZ = zone
  })

  afterAll(() => {
    if (originalTZ === undefined) {
      delete process.env.TZ
    } else {
      process.env.TZ = originalTZ
    }
  })

  const { springForward, fallBack } = ZONES[zone]

  describe('getDayDiff', () => {
    it('counts one day across the spring-forward transition', () => {
      const day = new Date(...springForward)

      expect(Helpers.getDayDiff(day, addCalendarDay(springForward))).to.equal(1)
    })

    it('counts one day across the fall-back transition', () => {
      const day = new Date(...fallBack)

      expect(Helpers.getDayDiff(day, addCalendarDay(fallBack))).to.equal(1)
    })

    it('counts two days across a transition and keeps the sign', () => {
      const before = new Date(springForward[0], springForward[1], springForward[2] - 1)
      const after = new Date(springForward[0], springForward[1], springForward[2] + 1)

      expect(Helpers.getDayDiff(before, after)).to.equal(2)
      expect(Helpers.getDayDiff(after, before)).to.equal(-2)
    })

    it('counts YYYY-MM-DD strings as calendar days around the DST transitions', () => {
      expect(Helpers.getDayDiff('2026-03-29', '2026-03-30')).to.equal(1)
      expect(Helpers.getDayDiff('2026-10-25', '2026-10-26')).to.equal(1)
      expect(Helpers.getDayDiff('2026-03-28', '2026-03-31')).to.equal(3)
    })
  })

  describe('countDays', () => {
    it('counts one day across the DST transitions', () => {
      expect(Helpers.countDays(new Date(...springForward), addCalendarDay(springForward))).to.equal(1)
      expect(Helpers.countDays(new Date(...fallBack), addCalendarDay(fallBack))).to.equal(1)
    })
  })
})

describe('minNights across the spring-forward transition (America/New_York)', () => {
  const originalTZ = process.env.TZ
  let wrapper

  beforeAll(() => {
    process.env.TZ = 'America/New_York'
  })

  afterAll(() => {
    if (originalTZ === undefined) {
      delete process.env.TZ
    } else {
      process.env.TZ = originalTZ
    }
  })

  afterEach(() => {
    wrapper.unmount()
  })

  const mountPicker = (props = {}) => {
    wrapper = mount(HotelDatePicker, {
      attachTo: document.body,
      props: { modelValue: true, alwaysVisible: true, startDate: new Date(2026, 2, 1), ...props },
    })
  }

  const daySquare = (n) =>
    wrapper
      .findAllComponents({ name: 'HotelDatePicker-Month' })[0]
      .findAll('.vhd__square')
      .find(
        (sq) =>
          !sq.find('.vhd__datepicker__month-day').classes().includes('vhd__datepicker__month-day--hidden') &&
          sq.find('.day').text() === String(n),
      )

  it('keeps March 8 disabled when check-in is March 7 and minNights is 2', async () => {
    mountPicker({ minNights: 2 })

    await daySquare(7).find('.vhd__datepicker__month-day').trigger('click')
    await daySquare(8).trigger('mouseenter')

    expect(daySquare(8).find('.vhd__datepicker__month-day').classes()).to.include(
      'vhd__datepicker__month-day--disabled',
    )
    expect(daySquare(8).find('.vhd__datepicker__tooltip').text()).to.equal('2 Nights minimum.')
  })

  it('keeps the check-in day disabled as a check-out with the default minNights (no 0-night stay)', async () => {
    mountPicker()

    await daySquare(8).find('.vhd__datepicker__month-day').trigger('click')
    await daySquare(8).trigger('mouseenter')

    expect(daySquare(8).find('.vhd__datepicker__month-day').classes()).to.include(
      'vhd__datepicker__month-day--disabled',
    )
  })
})
