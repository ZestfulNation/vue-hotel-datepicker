<template>
  <div
    class="vhd__datepicker__input"
    role="button"
    :aria-expanded="isOpen ? 'true' : 'false'"
    @click="$emit('toggle')"
    @keyup.enter.space.stop.prevent="$emit('toggle')"
    data-qa="vhd__datepickerInput"
    :class="inputClass"
    :tabindex="tabIndex"
  >
    {{ inputDate ? inputDate : i18n[inputDateType] }}
  </div>
</template>

<script>
export default {
  name: 'HotelDatePicker-DateInput',
  props: {
    isOpen: {
      type: Boolean,
      required: true,
    },
    inputDate: {
      type: String,
      default: null,
    },
    inputDateType: {
      type: String,
      default: 'check-in',
    },
    singleDaySelection: {
      type: Boolean,
      default: false,
    },
    i18n: {
      type: Object,
      required: true,
    },
  },
  emits: ['toggle'],
  computed: {
    inputClass() {
      return {
        'vhd__datepicker__input--is-active': this.isOpen && this.inputDate == null,
        'vhd__datepicker__input--single-date': this.singleDaySelection,
      }
    },
    tabIndex() {
      return this.inputDateType === 'check-in' ? 0 : -1
    },
  },
}
</script>
