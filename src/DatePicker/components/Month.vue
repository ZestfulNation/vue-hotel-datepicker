<template>
  <div
    ref="datepickerMonth"
    class="vhd__datepicker__month"
    :class="{ 'vhd__datepicker__month--with-week-numbers': showWeekNumbers }"
    @mouseenter="enterMonth($event)"
  >
    <p class="vhd__datepicker__month-name">
      {{ monthName }}
    </p>
    <week-row :i18n="i18n" :weekKey="weekKey" :firstDayOfWeek="firstDayOfWeek" />
    <div v-if="showWeekNumbers" class="vhd__datepicker__weeknumbers">
      <div
        class="vhd__datepicker__weeknumbers__number"
        v-for="(weekNumber, indexWN) in weekNumbers"
        :key="`vhd__datepicker__weeknumber__${weekNumber}-${indexWN}`"
      >
        {{ weekNumber }}
      </div>
    </div>
    <div
      class="vhd__square"
      v-for="(day, dayIndex) in month.days"
      :key="`${dayKey}-${dayIndex}`"
      @mouseenter="enterDay($event, day)"
    >
      <Day
        v-bind="dayProps"
        :belongsToThisMonth="day.belongsToThisMonth"
        :date="day.date"
        @clear-selection="clearSelection"
        @booking-clicked="handleBookingClicked"
        @day-clicked="handleDayClick"
      />
    </div>
  </div>
</template>

<script>
import { getLocaleName } from '../../utils/locale'
import Day from './Day.vue'
import WeekRow from './WeekRow.vue'
import Helpers from '../../helpers'

export default {
  name: 'HotelDatePicker-Month',
  components: {
    Day,
    WeekRow,
  },
  props: {
    month: {
      type: Object,
      required: true,
    },
    dayKey: {
      type: Number,
      required: true,
    },
    weekKey: {
      type: Number,
      required: true,
    },
    isDesktop: {
      type: Boolean,
      required: true,
    },
    showYear: {
      type: Boolean,
      required: true,
    },
    yearBeforeMonth: {
      type: Boolean,
      required: true,
    },
    firstDayOfWeek: {
      type: Number,
      required: true,
    },
    bookings: {
      type: Array,
      default: () => [],
    },
    activeMonthIndex: {
      type: Number,
    },
    checkIn: {
      type: Date,
    },
    checkIncheckOutHalfDay: {
      type: Object,
      default: () => ({}),
    },
    checkInPeriod: {
      type: Object,
      default: () => ({}),
    },
    checkOut: {
      type: Date,
    },
    disableCheckoutOnCheckin: {
      type: Boolean,
      default: false,
    },
    duplicateBookingDates: {
      type: Array,
      default: () => [],
    },
    hoveringDate: {
      type: Date,
    },
    hoveringPeriod: {
      type: Object,
      default: () => ({}),
    },
    hoveringTooltip: {
      default: true,
      type: Boolean,
    },
    i18n: {
      type: Object,
      default: () => ({}),
    },
    isOpen: {
      type: Boolean,
      required: true,
    },
    minNightCount: {
      type: Number,
      default: 0,
    },
    nextDisabledDate: {
      type: [Date, Number, String],
    },
    nextPeriodDisableDates: {
      type: Array,
      default: () => [],
    },
    options: {
      type: Object,
    },
    priceSymbol: {
      type: String,
      default: '',
    },
    priceDecimals: {
      type: [Number, null],
      default: 0,
    },
    screenSize: {
      type: String,
      default: '',
    },
    showCustomTooltip: {
      default: false,
      type: Boolean,
    },
    showPrice: {
      type: Boolean,
      default: false,
    },
    showWeekNumbers: {
      type: Boolean,
      default: false,
    },
    sortedDisabledDates: {
      type: Array,
      default: () => [],
    },
    sortedPeriodDates: {
      type: Array,
      default: () => [],
    },
    tooltipMessage: {
      default: null,
      type: String,
    },
  },
  emits: ['booking-clicked', 'clear-selection', 'day-clicked', 'enter-day', 'enter-month'],
  computed: {
    // Everything except the props that only Month itself uses is handed to each Day unchanged.
    dayProps() {
      const monthOnly = [
        'month',
        'dayKey',
        'weekKey',
        'isDesktop',
        'showYear',
        'yearBeforeMonth',
        'firstDayOfWeek',
        'showWeekNumbers',
      ]

      return Object.fromEntries(Object.entries(this.$props).filter(([name]) => !monthOnly.includes(name)))
    },
    monthName() {
      return this.getMonth(this.month.days[15].date)
    },
    weekNumbers() {
      return this.month.days
        .filter((day, index) => {
          return index % 7 === 0 && (day.belongsToThisMonth || this.month.days[index + 6].belongsToThisMonth)
        })
        .map((day) => this.getIsoWeek(day.date))
    },
  },
  methods: {
    ...Helpers,
    getMonth(date) {
      const month = 'MMMM'
      let format = month

      if (this.showYear) {
        const year = 'YYYY'

        format = this.yearBeforeMonth ? `${year} ${month}` : `${month} ${year}`
      }

      return this.dateFormater(date, format, getLocaleName(this.i18n)).trim()
    },
    enterDay(event, day) {
      this.$emit('enter-day', event, day)
    },
    enterMonth(event) {
      this.$emit('enter-month', event, this.month)
    },
    clearSelection() {
      this.$emit('clear-selection')
    },
    handleBookingClicked(event, date, currentBooking) {
      this.$emit('booking-clicked', event, date, currentBooking)
    },
    handleDayClick(event, date, formatDate, resetCheckin) {
      this.$emit('day-clicked', event, date, formatDate, resetCheckin)
    },
  },
}
</script>
