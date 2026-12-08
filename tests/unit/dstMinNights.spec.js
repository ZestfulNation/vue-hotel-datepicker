import { expect } from 'chai'
import { mount } from '@vue/test-utils'
import HotelDatePicker from '@/DatePicker/HotelDatePicker.vue'

// Regression tests for https://github.com/ZestfulNation/vue-hotel-datepicker/issues/351
// They exercise the minNights check across the March 8, 2026 spring-forward DST transition.
// Run with TZ=America/New_York to hit the DST path (the assertions also hold in any other timezone).
describe('minNights across a DST transition', () => {
  const mountPicker = (props = {}) =>
    mount(HotelDatePicker, {
      attachTo: document.body,
      props: { modelValue: true, alwaysVisible: true, startDate: new Date(2026, 2, 1), ...props },
    })
  const daySquare = (wrapper, n) =>
    wrapper
      .findAllComponents({ name: 'HotelDatePicker-Month' })[0]
      .findAll('.vhd__square')
      .find(
        (sq) =>
          !sq.find('.vhd__datepicker__month-day').classes().includes('vhd__datepicker__month-day--hidden') &&
          sq.find('.day').text() === String(n),
      )

  it('keeps March 8 disabled when check-in is March 7 and minNights is 2', async () => {
    const wrapper = mountPicker({ minNights: 2 })

    await daySquare(wrapper, 7).find('.vhd__datepicker__month-day').trigger('click')
    await daySquare(wrapper, 8).trigger('mouseenter')

    const mar8 = daySquare(wrapper, 8).find('.vhd__datepicker__month-day')

    expect(mar8.classes()).to.include('vhd__datepicker__month-day--disabled')
    expect(daySquare(wrapper, 8).find('.vhd__datepicker__tooltip').text()).to.equal('2 Nights minimum.')
    expect(wrapper.vm.checkOut).to.equal(null)
    wrapper.unmount()
  })

  it('does not allow a 0-night stay with the default minNights', async () => {
    const wrapper = mountPicker()

    await daySquare(wrapper, 8).find('.vhd__datepicker__month-day').trigger('click')
    await daySquare(wrapper, 8).trigger('mouseenter')

    const mar8 = daySquare(wrapper, 8).find('.vhd__datepicker__month-day')

    if (!mar8.classes().includes('vhd__datepicker__month-day--disabled')) {
      await mar8.trigger('click')
    }

    expect(wrapper.vm.checkOut).to.equal(null)
    wrapper.unmount()
  })
})
