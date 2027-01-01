import dayjs from '../dayjs'
import en from '../assets/i18n/en'
import { shortenString } from './date'

const registry = new WeakMap()
let counter = 0

const register = (name, i18n) => {
  const ordinals = i18n.ordinal || en.ordinal

  // `true` registers the locale for this name only. Without it dayjs also makes it the global locale, and the last
  // picker mounted would decide the language of every other picker on the page.
  dayjs.locale(
    name,
    {
      name,
      weekdays: i18n['day-names'],
      weekdaysShort: shortenString(i18n['day-names'], 3),
      months: i18n['month-names'],
      monthsShort: shortenString(i18n['month-names'], 3),
      // D is the day of the month, ordinal returns something like...  3rd or 11th
      ordinal: (D) => `D[${D < 10 ? ordinals[(D % 10) - 1] : ordinals[ordinals.length - 1]}]`,
    },
    true,
  )
}

/**
 * Name of the dayjs locale built from an `i18n` object. Each distinct `i18n` object gets its own locale, so pickers
 * with different languages can live on the same page. Use it with `dayjs(date).locale(name)`.
 */
export const getLocaleName = (i18n) => {
  const source = i18n || en
  let name = registry.get(source)

  if (!name) {
    counter += 1
    name = `vhd-i18n-${counter}`
    register(name, source)
    registry.set(source, name)
  }

  return name
}
