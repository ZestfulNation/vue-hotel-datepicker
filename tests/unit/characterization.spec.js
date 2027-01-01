// Characterization tests written before the v6 refactor. They pin down compatibility guarantees (deprecated aliases
// that must keep working, public methods) and document known defects with `it.fails`: a test marked `it.fails` states
// the CORRECT behavior and currently fails. When the defect is fixed the test starts passing, Vitest reports it, and
// the marker is removed in the same commit as the fix.
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { vi } from 'vitest'

import Datepicker from '@/DatePicker/HotelDatePicker.vue'
import Day from '@/DatePicker/components/Day.vue'
import BookingBullet from '@/DatePicker/components/BookingBullet.vue'
import en from '@/assets/i18n/en'
import es from '@/assets/i18n/es'
import esLatam from '@/assets/i18n/es-419'
import fr from '@/assets/i18n/fr'
import itLocale from '@/assets/i18n/it'
import pt from '@/assets/i18n/pt'

const d = (y, m, day) => new Date(y, m - 1, day)

describe('Backwards compatibility: deprecated aliases keep working', () => {
  it('emits both kebab-case and camelCase events on day and period selection', async () => {
    const wrapper = mount(Datepicker, { props: { modelValue: true, startDate: d(2030, 1, 1) } })

    wrapper.vm.handleDayClick({}, d(2030, 1, 8), '2030-01-08', false)
    await nextTick()
    wrapper.vm.handleDayClick({}, d(2030, 1, 12), '2030-01-12', false)
    await nextTick()

    const names = Object.keys(wrapper.emitted())

    ;['check-in-selected', 'day-clicked', 'dayClicked', 'period-selected', 'periodSelected'].forEach((name) => {
      expect(names, name).toContain(name)
    })

    expect(wrapper.emitted('day-clicked')).toHaveLength(wrapper.emitted('dayClicked').length)
    expect(wrapper.emitted('period-selected')[0].slice(1)).toEqual(wrapper.emitted('periodSelected')[0].slice(1))
    wrapper.unmount()
  })

  it('emits bookingClicked next to booking-clicked', () => {
    const wrapper = mount(Datepicker, { props: { modelValue: true } })
    const booking = { checkInDate: '2030-01-05', checkOutDate: '2030-01-10' }

    wrapper.vm.handleBookingClicked('event', d(2030, 1, 5), booking)

    expect(wrapper.emitted('booking-clicked')).toHaveLength(1)
    expect(wrapper.emitted('bookingClicked')).toHaveLength(1)
    wrapper.unmount()
  })

  it('emits handleCheckinCheckoutHalfDay next to handle-checkin-checkout-half-day', () => {
    const wrapper = mount(Datepicker, { props: { modelValue: true, disabledDates: ['2030-01-10', '2030-01-11'] } })

    expect(wrapper.emitted('handle-checkin-checkout-half-day').length).toBeGreaterThan(0)
    expect(wrapper.emitted('handleCheckinCheckoutHalfDay')).toHaveLength(
      wrapper.emitted('handle-checkin-checkout-half-day').length,
    )
    wrapper.unmount()
  })

  it('emits starting-date-changed next to check-in-changed', async () => {
    const wrapper = mount(Datepicker, { props: { modelValue: true, startDate: d(2030, 1, 1) } })

    wrapper.vm.handleDayClick({}, d(2030, 1, 8), '2030-01-08', false)
    await nextTick()

    expect(wrapper.emitted('check-in-changed')).toHaveLength(1)
    expect(wrapper.emitted('starting-date-changed')).toHaveLength(1)
    wrapper.unmount()
  })

  it('disabledDaysOfWeek disables the listed weekdays, case-insensitive, and disabledWeekDays overrides it', () => {
    const wrapper = mount(Datepicker, {
      props: { modelValue: true, disabledDaysOfWeek: ['Saturday', 'sunday'], disabledWeekDays: { sunday: false } },
    })

    expect(wrapper.vm.disabledWeekDaysObject).toMatchObject({ saturday: true, sunday: false, monday: false })
    wrapper.unmount()
  })

  it('exposes the public methods that consumers call through a template ref', () => {
    const wrapper = mount(Datepicker, { props: { modelValue: true } })

    ;[
      'showDatepicker',
      'hideDatepicker',
      'toggleDatepicker',
      'clearSelection',
      'renderNextMonth',
      'renderPreviousMonth',
    ].forEach((method) => {
      expect(typeof wrapper.vm[method], method).toBe('function')
    })

    wrapper.vm.showDatepicker()
    expect(wrapper.vm.isOpen).toBe(true)
    wrapper.vm.toggleDatepicker()
    expect(wrapper.vm.isOpen).toBe(false)
    wrapper.unmount()
  })

  it('renders a tooltip message with HTML in a hovered day', async () => {
    const date = d(2030, 1, 11)
    const wrapper = mount(Day, {
      props: {
        belongsToThisMonth: true,
        checkIn: d(2030, 1, 8),
        checkOut: null,
        date,
        hoveringDate: date,
        isOpen: true,
        minNightCount: 1,
        screenSize: 'desktop',
        showCustomTooltip: true,
        tooltipMessage: 'Line one<br/>Line two',
        options: { startDate: d(2030, 1, 1), endDate: Infinity, hoveringTooltip: true, disabledWeekDaysObject: {} },
      },
    })

    await nextTick()

    expect(wrapper.find('.vhd__datepicker__tooltip').html()).toContain('Line one<br>Line two')
    wrapper.unmount()
  })
})

describe('Locale files', () => {
  const locales = { en, es, 'es-419': esLatam, fr, it: itLocale, pt }
  const keysOf = (object, prefix = '') =>
    Object.entries(object).flatMap(([key, value]) =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? keysOf(value, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    )

  Object.entries(locales).forEach(([name, locale]) => {
    it(`${name} has the same keys as en`, () => {
      expect(keysOf(locale).sort()).toEqual(keysOf(en).sort())
    })

    it(`${name} has 7 day names and 12 month names`, () => {
      expect(locale['day-names']).toHaveLength(7)
      expect(locale['month-names']).toHaveLength(12)
    })
  })
})

describe('BookingBullet', () => {
  const booking = { checkInDate: '2030-01-05', checkOutDate: '2030-01-09', style: { backgroundColor: 'red' } }

  it('renders a bullet and a pipe on the check-in day', () => {
    const wrapper = mount(BookingBullet, {
      props: { currentBooking: booking, formatDate: '2030-01-05', previousBooking: null },
    })

    expect(wrapper.findAll('.vhd__bullet')).toHaveLength(1)
    expect(wrapper.find('.vhd__bullet').classes()).toContain('vhd__checkIn')
    expect(wrapper.find('.vhd__pipe').classes()).toContain('vhd__checkIn')
    expect(wrapper.find('.vhd__bullet').attributes('style')).toContain('background-color: red')
  })

  it('renders only a pipe on a day in the middle of the booking', () => {
    const wrapper = mount(BookingBullet, {
      props: { currentBooking: booking, formatDate: '2030-01-07', previousBooking: null },
    })

    expect(wrapper.findAll('.vhd__bullet')).toHaveLength(0)
    expect(wrapper.findAll('.vhd__pipe')).toHaveLength(1)
  })

  it('renders the extra bullet and pipe of the previous booking on a shared check-out/check-in day', () => {
    const previous = { checkInDate: '2030-01-01', checkOutDate: '2030-01-05', style: { backgroundColor: 'blue' } }
    const wrapper = mount(BookingBullet, {
      props: {
        currentBooking: booking,
        duplicateBookingDates: ['2030-01-05'],
        formatDate: '2030-01-05',
        previousBooking: previous,
      },
    })

    expect(wrapper.findAll('.vhd__bullet')).toHaveLength(2)
    expect(wrapper.findAll('.vhd__pipe')).toHaveLength(2)
    expect(wrapper.findAll('.vhd__checkInCheckOut').length).toBeGreaterThan(0)
  })
})

describe('Lifecycle (known defects)', () => {
  afterEach(() => {
    vi.useRealTimers()
    window.innerWidth = 1024
  })

  // Defect: onElementHeightChange schedules a recursive 1s timer on document.body that unmounted() never cancels.
  it.fails('stops the height polling timer when the component is unmounted', () => {
    vi.useFakeTimers()

    const wrapper = mount(Datepicker, { props: { modelValue: true } })

    wrapper.unmount()

    expect(vi.getTimerCount()).toBe(0)
  })

  // Defect: the click-outside and Escape listeners are registered only if the screen is desktop-sized at mount time.
  it.fails('closes the picker on an outside click after the window grows from mobile to desktop size', async () => {
    window.innerWidth = 400

    const wrapper = mount(Datepicker, { attachTo: document.body, props: { modelValue: true } })

    window.innerWidth = 1024
    window.dispatchEvent(new Event('resize'))
    await nextTick()

    wrapper.vm.isOpen = true
    document.body.dispatchEvent(new Event('click', { bubbles: true }))
    await nextTick()

    expect(wrapper.vm.isOpen).toBe(false)
    wrapper.unmount()
    document.body.style.overflow = ''
  })

  it('removes the document listeners it registered on unmount (desktop)', () => {
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')
    const wrapper = mount(Datepicker, { props: { modelValue: true } })

    wrapper.unmount()

    const added = add.mock.calls.map(([type]) => type).sort()
    const removed = remove.mock.calls.map(([type]) => type).sort()

    expect(added).toEqual(expect.arrayContaining(['click', 'keyup']))
    expect(removed).toEqual(expect.arrayContaining(['click', 'keyup']))
    add.mockRestore()
    remove.mockRestore()
  })
})

describe('Localization (known defect)', () => {
  // Defect: configureI18n registers the same global dayjs locale for every instance, so the last picker mounted wins.
  it.fails('keeps each picker in its own language when two pickers with different i18n share a page', async () => {
    const english = mount(Datepicker, {
      props: { modelValue: true, startDate: d(2030, 1, 1), alwaysVisible: true, i18n: en },
    })
    const spanish = mount(Datepicker, {
      props: { modelValue: true, startDate: d(2030, 1, 1), alwaysVisible: true, i18n: es },
    })

    english.vm.reRender()
    await nextTick()

    expect(english.find('.vhd__datepicker__month-name').text()).toBe('January 2030')
    expect(spanish.find('.vhd__datepicker__month-name').text()).toBe('Enero 2030')
    english.unmount()
    spanish.unmount()
  })
})

describe('Bookings ordering (to be decided)', () => {
  // sortBookings compares the check-in of one booking with the check-out of the other. With non-overlapping bookings
  // the order is chronological; this pins the current result for overlapping and nested bookings.
  it('orders bookings that do not overlap chronologically', () => {
    const wrapper = mount(Datepicker, {
      props: {
        modelValue: true,
        bookings: [
          { checkInDate: '2030-03-01', checkOutDate: '2030-03-05', style: {} },
          { checkInDate: '2030-01-01', checkOutDate: '2030-01-05', style: {} },
          { checkInDate: '2030-02-01', checkOutDate: '2030-02-05', style: {} },
        ],
      },
    })

    expect(wrapper.vm.sortBookings.map((b) => b.checkInDate)).toEqual(['2030-01-01', '2030-02-01', '2030-03-01'])
    wrapper.unmount()
  })

  it('pins the current order for nested bookings', () => {
    const wrapper = mount(Datepicker, {
      props: {
        modelValue: true,
        bookings: [
          { checkInDate: '2030-01-10', checkOutDate: '2030-01-12', style: {} },
          { checkInDate: '2030-01-05', checkOutDate: '2030-01-20', style: {} },
        ],
      },
    })

    expect(wrapper.vm.sortBookings.map((b) => b.checkInDate)).toMatchSnapshot()
    wrapper.unmount()
  })
})
