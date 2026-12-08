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
})
