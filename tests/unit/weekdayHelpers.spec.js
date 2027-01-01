import { nextDateByDayOfWeek, nextDateByDayOfWeekArray, nextDateByDayOfWeekObject } from '@/utils/date'
import Helpers from '@/helpers'
import en from '@/assets/i18n/en'
import es from '@/assets/i18n/es'

const d = (y, m, day) => new Date(y, m - 1, day)

describe('weekday helpers', () => {
  // 2030-01-08 is a Tuesday.
  const reference = d(2030, 1, 8)

  it('finds the next occurrence of an English weekday name, strictly after the reference date', () => {
    expect(new Date(nextDateByDayOfWeek('saturday', reference))).toEqual(d(2030, 1, 12))
    expect(new Date(nextDateByDayOfWeek('Tuesday', reference))).toEqual(d(2030, 1, 15))
  })

  it('ignores the i18n argument: names passed in are English keys, never localized labels', () => {
    // v5.1.5 looked the name up in i18n["day-names"] ("Sun", "Mon"...) and never returned when nothing matched.
    expect(new Date(Helpers.nextDateByDayOfWeek('saturday', reference, en))).toEqual(d(2030, 1, 12))
    expect(new Date(Helpers.nextDateByDayOfWeek('saturday', reference, es))).toEqual(d(2030, 1, 12))
  })

  it('returns an invalid date for an unknown name instead of looping forever', () => {
    expect(Number.isNaN(nextDateByDayOfWeek('funday', reference))).toBe(true)
  })

  it('picks the closest of several weekdays', () => {
    expect(nextDateByDayOfWeekArray(['saturday', 'thursday'], reference)).toEqual(d(2030, 1, 10))
    expect(nextDateByDayOfWeekArray(['funday'], reference)).toBe(null)
    expect(nextDateByDayOfWeekObject({ saturday: true, thursday: false, friday: true }, reference)).toEqual(
      d(2030, 1, 11),
    )
  })
})

describe('clicking a day with disabled weekdays and no disabled dates', () => {
  it('sets the next disabled date instead of hanging (regression: v5.1.5 looped forever)', async () => {
    const { mount } = await import('@vue/test-utils')
    const { default: Datepicker } = await import('@/DatePicker/HotelDatePicker.vue')
    const wrapper = mount(Datepicker, {
      props: { modelValue: true, startDate: d(2030, 1, 1), disabledWeekDays: { saturday: true } },
    })

    wrapper.vm.handleDayClick({}, d(2030, 1, 8), '2030-01-08', false)

    expect(wrapper.vm.nextDisabledDate).toEqual(d(2030, 1, 12))
    wrapper.unmount()
  })
})
