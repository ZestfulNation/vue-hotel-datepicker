# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm serve          # dev server (App.vue demo), via Vite
pnpm build          # build library to dist/ (cjs, es, umd), via Vite lib mode
pnpm test:unit      # run all Vitest tests once
pnpm test:unit:watch # run Vitest in watch mode
pnpm lint           # ESLint (vue3-essential + prettier) over src and tests
```

Run a single test file (Vitest filters by filename substring, not `--testPathPattern`):
```bash
pnpm test:unit -- datepickerDay
```

Use **pnpm** (not npm/yarn). Run the tests in several time zones before finishing a change, for example `TZ=America/New_York pnpm test:unit` (CI runs UTC, America/New_York, Europe/Madrid, Australia/Sydney and Atlantic/Azores).

## Architecture

This is a **Vue 3** date range picker published as a library, built with **Vite** (`vite.config.js`, lib mode). It produces `dist/vueHotelDatepicker.cjs` (cjs), `vueHotelDatepicker.es.js`, and `vueHotelDatepicker.umd.js`. `src/index.js` is the library entry point and registers the component via a Vue plugin `install()`.

### Component tree

```
HotelDatePicker.vue       ← root, owns all state (checkIn, checkOut, months[], isOpen, …)
  DateInput.vue           ← check-in / check-out text inputs
  Month.vue               ← renders one calendar month, delegates all props downward
    WeekRow.vue           ← day-name header row
    Day.vue               ← single day cell; all CSS class logic lives here
      Price.vue           ← optional price display inside a day cell
      BookingBullet.vue   ← coloured dot overlay for booked ranges
```

### State flow

All state lives in `HotelDatePicker`. It builds one `monthProps` object and hands it to `Month`, which passes everything except its own props to each `Day` through `dayProps`. Events bubble back up: `day-clicked` → `Month.handleDayClick` → `HotelDatePicker.handleDayClick`.

The picker uses the Vue 3 `v-model` convention: the prop is `modelValue` (not `value`) and it emits `update:modelValue`. `modelValue` controls whether the picker is rendered at all (`v-if="modelValue"` on the root). Visibility within the rendered picker is the separate `isOpen` computed (with get/set).

### Shared helpers

Date logic lives in `src/utils/date.js` as pure functions. `src/helpers.js` re-exports them in one object (plus `pluralize` and the touch handlers, which need component state) that `HotelDatePicker`, `Month` and `Day` spread into `methods`. `src/utils/locale.js` (one dayjs locale per `i18n` object), `src/utils/periods.js` and `src/utils/throttle.js` hold the rest. Always pass calendar days through `toLocalDate`/`getDayDiff`, never through `new Date('YYYY-MM-DD')`.

### Styling

All CSS classes use the `vhd__` prefix. Styles live in `src/assets/scss/index.scss` (single file, SCSS variables/mixins in `_variables.scss` / `_mixins.scss`). Responsive breakpoints: phone < 480px, tablet 480–767px, desktop ≥ 768px. `isDesktop` in `HotelDatePicker` maps to the 768px threshold and is derived from a `screenSize` value (`smartphone`/`tablet`/`desktop`) tracked on window resize.

### i18n

Default English strings are in `src/assets/i18n/en.js` and imported as the default for the `i18n` prop. Additional locale files (es, es-419, fr, it, pt) are in the same directory. `dayjs` formats dates; `getLocaleName(i18n)` registers a locale per `i18n` object and the formatters use it with `dayjs(date).locale(name)`, so never call `dayjs.locale(name, config)` without the third `true` argument (it would change the global locale).

### Period types

`periodDates` entries can be `nightly`, `weekly_by_saturday`, or `weekly_by_sunday`. Weekly periods enforce checkout only on that specific day. The `minimumDuration` for weekly periods is in **weeks** (multiplied by 7 internally), while for nightly it is in nights.

### CSS class naming on Day

`Day.vue` computes several class strings in parallel computed properties (`dayClass`, `disabledClass`, `checkinCheckoutClass`, `bookingClass`, `halfDayClass`) that are all applied simultaneously. When debugging visual states, check all five.

### Tests

Tests use `@vue/test-utils` with Chai's `expect` (the snapshot suites use Vitest's global `expect` because they need `toMatchSnapshot`), running under `jsdom` (configured in the `test` block of `vite.config.js`). Test files live in `tests/unit/` and import components via the `@` alias (mapped to `src/` in `vite.config.js`).

`tests/unit/goldenMaster.spec.js` and `goldenMasterDay.spec.js` snapshot the rendered DOM (and the `Day` class matrix) and were generated from v5.1.5. A refactor must leave them unchanged. If a change is intended, run `vitest run -u` and review the snapshot diff line by line. `characterization.spec.js` covers the public aliases and the lifecycle fixes.

### Demo

The demo site lives in `demo/` (`App.vue`, `docs.js`, `main.js`, `entry-server.js`); `pnpm build:demo` builds and pre-renders it. It is not part of the published package.
