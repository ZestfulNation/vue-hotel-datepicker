# Changelog

# v5.1.4 - 2026-12-08:
- **Fix**: `getDayDiff` now compares calendar days, so `minNights` is enforced correctly across DST transitions. Previously the day before the first valid check-out could be clicked after a spring-forward change, allowing stays shorter than `minNights` (#351, #354)
- **Fix**: `YYYY-MM-DD` strings passed to `startDate`, `endDate` and `disabledDates` are now read as local calendar days instead of UTC midnight. West of UTC they used to resolve to the previous day (#355)
- **Fix**: `disabledDaysOfWeek` disabled the wrong weekday east of UTC because it used `getUTCDay()` instead of `getDay()` (#355)
- **Note**: Date-only strings are now read as local calendar days. If you offset dates to work around the old behavior, remove the offset.
- Tests: new time zone suites run under `America/New_York`, `Europe/Madrid`, `Australia/Sydney` and `Atlantic/Azores` (#354, #355)
- Dependency updates: `vite` 8.2.4 (#349), `undici` 7.30.1 (#350), `glob` 13.0.7 (#352), `cross-spawn` 7.1.2 (#353)
- Docs: pre-rendered demo and documentation pages (#348), new props, methods and events documentation, redesigned demo page, and a note on the Vue 3 requirement

# v5.1.3 - 2026-10-14:
- Security: updated vulnerable transitive dependency resolutions (`undici` 7.30.0, `brace-expansion` 5.0.12, `source-map-js` 1.2.2, `postcss-selector-parser` 7.1.6) (#344)
- Added an initial `index.html` for the project and cleaned up package configuration
- Removed the release workflow

# v5.1.2 - 2026-10-14:
- Version bump for the security update (no git tag was created for this version)

# v5.1.1 - 2026-08-20:
- **Feat**: replaced `fecha` with `dayjs` for date formatting and locale handling (#341)
- **Feat**: new Spanish (Latin America) locale `es-419`, and updates to the existing `es`, `fr`, `it`, `pt` and `en` locale files
- **Fix**: `disabledDates` were missing or only partially applied when `bookings` were present
- Added test coverage for i18n behavior (custom day names, month names, ordinal day suffix)
- Fixed the repository URL format in `package.json`

# v5.0.1 - 2026-07-11:
- **Breaking vs v4**: the `modelValue` prop (Vue 3 `v-model`) now controls the visibility of the date picker. Use `<HotelDatePicker :modelValue="true" />` to render it
- Added a demo page deployment workflow and refreshed the demo page
- Updated the Node.js version used by GitHub Actions to 24
- Docs: fixed the npm badge link and removed the Travis CI badge from the README

# v5.0.0 - 2026-07-11:
- **fix**: `priceDecimals` prop and related pricing display.
- **feat**: updated package exports and improved component registration (Vue plugin `install()`)
- **fix**: CommonJS build output renamed to `.cjs` extension
- **feat**: SCSS preprocessor options added to Vite configuration
- **refactor**: `DatePicker` component structure and props
- Accessibility: added `aria-label`s to next/previous month buttons
- Expanded unit test coverage

# v4.6.1 - 2026-07-11:
- Bugfixes (`priceDecimals` not working)
- Added CLAUDE.md file

# v4.6.0 - 2022-12-29:
- Added `showWeekNumbers` prop to display ISO week numbers
- Dependency and packaging updates

# v4.5.1 - 2021-12-28:
- Bugfixes from merged PRs, including correct function called on date formatting (#502)

# v4.5 - 2021-09-09:
- Fix: don't create an extra month in `generateInitialMonths` when `showSingleMonth` is set
- Linting and version bump

# v4.4.3 - 2021-08-09:
- Fix: max nights not showing (#296)
- New `previous-month-rendered` event, emitted on every previous-month click
- New `check-in-selected` event
- Fix: `generateInitialMonths` creates only one month when `showSingleMonth` is set
- Fix: next month not rendering when the end date falls on that month in single month view

# v4.4.2 - 2021-07-16:
- Price can now be a string or a float
- New `priceDecimals` prop
- i18n assets added to `public`

# v4.4.1 - 2021-07-16:
- Price can now be a string or a float
- New `priceDecimals` prop

# v4.3.1 - 2021-06-25:
- Dependency security bumps (lodash, postcss, browserslist, ws, and others)
- Fix: mobile datepicker error (#269)

# v4.3:
- Improved price styling (fixed #264)
- Added price currency symbol string, for instance: '$', 'EUR'. The new prop is `priceSymbol`, default at empty string
# v4.2:
- Fixed #257: Disabled dates not updating when new dates are added
- New [CHANGELOG.md](CHANGELOG.md) file

# v4.1 - 2021-01-14
- correct configuration in i18n `fecha` package
- Italian added on demo (dev) page
- new prop `yearBeforeMonth`

# v4.0 - 2021-01-14

## Important Fixes!
* Now is working properly in mobile.

## Featured changes
* Language now is available in a folder with different translations available: es, en, pt, fr (ISO lang codes)
* New prop `disabledWeekDays`: An object with the following properties: `sunday`, `monday`, `tuesday`, `wednesday`, `thursday`, `friday`, `saturday`, the value indicates if that day is disabled (true) or enabled (false).
* New event `next-month-rendered` (Beta 11)
* SCSS now in a separated file
* Dependencies updated.

## Documentation Improvements
* Props
* Events

## Featured changes
* **New Event** `next-month-rendered`, emitted every time the next month button is pressed and a new month is rendered.
* #201 UX improvements related to check-in selection.

## Deprecation
* Prop: `disabledDaysOfWeek`: use the new `disabledWeekDays` instead. `disabledWeekDays` and `disabledDaysOfWeek` both work but `disabledWeekDays` take precedence.
* Events: `bookingClicked`, `dayClicked`, `handleCheckIncheckOutHalfDay` and `periodSelected`,  now use kebab-case as recommended in Vue documentation (old names still works and will be removed in v5)

## Breaking changes
* `showYear` now is true by default
* `value`  now is `false` by default

## Other changes
* "npm" and "pnpm" lock files with version bump.
* PR #230: Use relative units instead of px
* PR #246: Dependencies fixes.
* PR #241: Add `price` argument to `periodDates` doc.
* PR #259: Dates become disabled when toggling month (`singleDaySelection`)
* Improvements
* value is Boolean as expected.
* Component renaming (src)
* fixed range highlight selection showing on "singleDaySelection"
* fixed `startingDateValue` cleared when open the datepicker.
* minor bug fixes
