import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

import Datepicker from '@/DatePicker/HotelDatePicker.vue'
import es from '@/assets/i18n/es'

const d = (y, m, day) => new Date(y, m - 1, day)

const mountOpen = async (props = {}) => {
  const wrapper = mount(Datepicker, {
    attachTo: document.body,
    props: { modelValue: true, startDate: d(2030, 1, 1), ...props },
  })

  wrapper.vm.isOpen = true
  await nextTick()

  return wrapper
}

const dayCell = (wrapper, label) =>
  wrapper.findAll('.vhd__datepicker__month-day').find((c) => c.attributes('aria-label') === label)

describe('Accessibility (minimum for v6.0)', () => {
  it('names each day of the month with its full date and hides the days of other months', async () => {
    const wrapper = await mountOpen()
    const cell = dayCell(wrapper, 'Tue, 1 January 2030')

    expect(cell).toBeTruthy()
    expect(cell.attributes('role')).toBe('button')

    const hidden = wrapper.findAll('.vhd__datepicker__month-day--hidden')

    expect(hidden.length).toBeGreaterThan(0)
    expect(hidden[0].attributes('aria-hidden')).toBe('true')
    expect(hidden[0].attributes('aria-label')).toBeUndefined()
    wrapper.unmount()
  })

  it('uses the language of i18n in the day name', async () => {
    const wrapper = await mountOpen({ i18n: es })

    expect(dayCell(wrapper, 'Mar, 1 Enero 2030')).toBeTruthy()
    wrapper.unmount()
  })

  it('marks disabled days with aria-disabled and leaves valid ones enabled', async () => {
    const wrapper = await mountOpen({ halfDay: false, disabledDates: ['2030-01-10'] })

    expect(dayCell(wrapper, 'Thu, 10 January 2030').attributes('aria-disabled')).toBe('true')
    expect(dayCell(wrapper, 'Fri, 11 January 2030').attributes('aria-disabled')).toBe('false')
    wrapper.unmount()
  })

  it('selects a day with Enter and with Space', async () => {
    const wrapper = await mountOpen({ minNights: 1 })

    await dayCell(wrapper, 'Tue, 8 January 2030').trigger('keydown', { key: 'Enter' })
    expect(wrapper.vm.checkIn).toEqual(d(2030, 1, 8))

    await dayCell(wrapper, 'Fri, 11 January 2030').trigger('keydown', { key: ' ' })
    expect(wrapper.vm.checkOut).toEqual(d(2030, 1, 11))
    wrapper.unmount()
  })

  it('reports the selected boundary days with aria-pressed', async () => {
    const wrapper = await mountOpen()

    await dayCell(wrapper, 'Tue, 8 January 2030').trigger('click')

    expect(dayCell(wrapper, 'Tue, 8 January 2030').attributes('aria-pressed')).toBe('true')
    expect(dayCell(wrapper, 'Wed, 9 January 2030').attributes('aria-pressed')).toBe('false')
    wrapper.unmount()
  })

  it('exposes the open state on the date inputs', async () => {
    const wrapper = mount(Datepicker, { props: { modelValue: true } })
    const input = wrapper.find('[data-qa="vhd__datepickerInput"]')

    expect(input.attributes('role')).toBe('button')
    expect(input.attributes('aria-expanded')).toBe('false')

    await input.trigger('keyup', { key: 'Enter' })
    expect(wrapper.find('[data-qa="vhd__datepickerInput"]').attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('labels the month buttons and the clear button from i18n, with English fallbacks', async () => {
    const wrapper = await mountOpen({ i18n: es })

    expect(wrapper.find('.vhd__datepicker__month-button--prev').attributes('aria-label')).toBe('Mes anterior')
    expect(wrapper.find('.vhd__datepicker__month-button--next').attributes('aria-label')).toBe('Mes siguiente')
    wrapper.unmount()

    const { 'previous-month': omitted, ...withoutKeys } = es
    const custom = await mountOpen({ i18n: withoutKeys })

    expect(custom.find('.vhd__datepicker__month-button--prev').attributes('aria-label')).toBe('Previous Month')
    expect(custom.find('.vhd__datepicker__clear-button').attributes('aria-label')).toBe('Borrar selección')
    custom.unmount()
  })

  it('clears the selection with Enter on the clear button', async () => {
    const wrapper = await mountOpen()

    await dayCell(wrapper, 'Tue, 8 January 2030').trigger('click')
    expect(wrapper.vm.checkIn).not.toBe(null)

    await wrapper.find('.vhd__datepicker__clear-button').trigger('keyup', { key: 'Enter' })
    expect(wrapper.vm.checkIn).toBe(null)
    wrapper.unmount()
  })
})
