# Migrating from v5 to v6

v6 has **no breaking changes** to the component API. Props, events, exposed methods, CSS class names, the `data-qa` attribute and the DOM structure are the same as in v5.1.5. The only things you may need to check are the packaging changes below.

## What you need to check

### 1. Vue is a peer dependency

`vue` is no longer installed by the picker. It needs to be in your own `package.json` (every Vue 3 app already has it).

```bash
npm install vue@^3.4.0
```

If your package manager reports a peer dependency warning, install or upgrade `vue` to `^3.4.0` or later.

### 2. `lodash.throttle` and `postcss` are no longer dependencies

Nothing to do unless your own code imported them through the picker's dependency tree. If it did, add them to your own `package.json`.

### 3. Importing the stylesheet

The import from the README now resolves in every tool that honors `package.json` `exports`:

```js
import 'vue-hotel-datepicker/dist/vueHotelDatepicker.css'
// or the shorter alias
import 'vue-hotel-datepicker/style.css'
```

### 4. Deep imports of `src/`

`exports` never allowed `vue-hotel-datepicker/src/...` imports. If you relied on a bundler alias to reach `src/`, note that the demo files (`App.vue`, `docs.js`, `main.js`, `entry-server.js`) moved out of the package and that `src/helpers.js` now re-exports the functions in `src/utils/date.js`.

## Behavior that changed (fixes)

| Area | v5.1.5 | v6.0.0 |
|---|---|---|
| `disabledWeekDays` / `disabledDaysOfWeek` without matching `disabledDates` | Clicking a day froze the page | Works, the next disabled weekday is found |
| `i18n` on pickers with different languages on one page | Last mounted picker set the language for all | Each picker uses its own `i18n` |
| `height-changed` | Polling never stopped and only the last picker emitted | Per picker, stopped on unmount |
| Click outside / `Esc` after resizing from mobile to desktop size | Stopped working | Works |
| `renderNextMonth` throttle | Shared between all pickers | Per picker |
| `perioddates` attribute on the month element | Rendered as `[object Object]` | Not rendered |

If you worked around one of these (for example by mounting pickers with the same `i18n` object, or by passing a custom element to the height watcher), you can remove the workaround.

## Aliases that keep working

These names are no longer described as deprecated. They are aliases and nothing is removed.

| Alias | Preferred name |
|---|---|
| prop `disabledDaysOfWeek` | prop `disabledWeekDays` |
| event `bookingClicked` | event `booking-clicked` |
| event `dayClicked` | event `day-clicked` |
| event `periodSelected` | event `period-selected` |
| event `handleCheckinCheckoutHalfDay` | event `handle-checkin-checkout-half-day` |
| event `starting-date-changed` | event `check-in-changed` |
| event `ending-date-changed` | event `check-out-changed` |

## New

- Accessibility attributes and keyboard support (see the changelog). The markup only gains attributes (`role`, `aria-*`, `tabindex` on the mobile close button). If you snapshot the rendered HTML in your own tests, update those snapshots. Four optional `i18n` keys name the buttons: `previous-month`, `next-month`, `clear-selection` and `close`. Add them to your custom `i18n` objects to translate them; without them the English text is used.
- TypeScript declarations ship with the package (`HotelDatePickerProps`, `HotelDatePickerI18n`, `HotelDatePickerBooking`, `HotelDatePickerPeriod`, `HotelDatePickerInstance`).
- Prop validators and `emits` declarations. An invalid value (for example `firstDayOfWeek="7"`) now logs a warning in development builds. It never throws.
