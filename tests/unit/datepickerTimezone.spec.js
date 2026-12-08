import { expect } from 'chai'
import DatepickerHelpers from '../../src/helpers'

// Date-only strings (YYYY-MM-DD) must resolve to the same local calendar day in every time zone.
describe('Datepicker Helpers time zone handling', () => {
  describe('toLocalDate', () => {
    it('parses a YYYY-MM-DD string as local midnight, whatever the time zone', () => {
      const date = DatepickerHelpers.toLocalDate('2020-01-05')

      expect(date.getFullYear()).to.equal(2020)
      expect(date.getMonth()).to.equal(0)
      expect(date.getDate()).to.equal(5)
      expect(date.getHours()).to.equal(0)
    })

    it('returns an equal Date when given a Date or a timestamp', () => {
      const date = new Date(2020, 0, 5, 13, 30)

      expect(DatepickerHelpers.toLocalDate(date)).to.eql(date)
      expect(DatepickerHelpers.toLocalDate(date.getTime())).to.eql(date)
    })

    it('keeps native parsing for full ISO date-time strings', () => {
      expect(DatepickerHelpers.toLocalDate('2020-01-05T12:00:00Z')).to.eql(new Date('2020-01-05T12:00:00Z'))
    })
  })

  describe('compareDay with date-only strings', () => {
    it('treats a YYYY-MM-DD string as the same calendar day as the local Date', () => {
      expect(DatepickerHelpers.compareDay('2020-01-05', new Date(2020, 0, 5))).to.equal(0)
      expect(DatepickerHelpers.compareDay(new Date(2020, 0, 5, 23, 0), '2020-01-05')).to.equal(0)
    })
  })

  describe('getMonthDiff with date-only strings', () => {
    it('reads the month from the local calendar day', () => {
      expect(DatepickerHelpers.getMonthDiff('2020-01-01', new Date(2020, 1, 15))).to.equal(1)
    })
  })

  describe('toLocalDate with invalid calendar dates', () => {
    it('returns an Invalid Date for a rolled-over date such as 2020-02-31', () => {
      expect(Number.isNaN(DatepickerHelpers.toLocalDate('2020-02-31').getTime())).to.equal(true)
    })
  })

  describe('helpers that receive date-only strings', () => {
    it('validateDateBetweenTwoDates includes the first day and excludes the day after the last', () => {
      expect(DatepickerHelpers.validateDateBetweenTwoDates('2020-01-05', '2020-01-10', new Date(2020, 0, 4))).to.equal(
        false,
      )
      expect(DatepickerHelpers.validateDateBetweenTwoDates('2020-01-05', '2020-01-10', new Date(2020, 0, 5))).to.equal(
        true,
      )
      expect(DatepickerHelpers.validateDateBetweenTwoDates('2020-01-05', '2020-01-10', new Date(2020, 0, 10))).to.equal(
        true,
      )
      expect(DatepickerHelpers.validateDateBetweenTwoDates('2020-01-05', '2020-01-10', new Date(2020, 0, 11))).to.equal(
        false,
      )
    })

    it('countDays counts calendar days between two strings', () => {
      expect(DatepickerHelpers.countDays('2020-01-05', '2020-01-10')).to.equal(5)
    })

    it('addDays adds days to the local calendar day of a string', () => {
      expect(DatepickerHelpers.addDays('2020-01-05', 2)).to.eql(new Date(2020, 0, 7))
    })

    it('getNextDate returns the closest date on or after the reference string', () => {
      expect(DatepickerHelpers.getNextDate(['2020-01-04', '2020-01-06'], '2020-01-05')).to.equal('2020-01-06')
      expect(DatepickerHelpers.getNextDate(['2020-01-05'], '2020-01-05')).to.equal('2020-01-05')
    })
  })
})
