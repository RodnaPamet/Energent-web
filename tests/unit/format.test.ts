import { compareNames } from '@/lib/i18n/collation';
import { formatMoment } from '@/lib/i18n/format-date';
import { formatDecimal, formatEur, MISSING } from '@/lib/i18n/format-number';

const plain = (text: string) => text.replace(/[\u00A0\u202F]/g, ' ');

describe('numbers', () => {
    it('are written in the reader\'s language', () => {
        expect(plain(formatDecimal('1234567.891', 'bg', 2))).toBe('1 234 567,89');
        expect(formatDecimal('1234567.891', 'en', 2)).toBe('1,234,567.89');
        expect(plain(formatEur('1234.5', 'bg'))).toBe('1 234,50 €');
        expect(formatEur('-1234.5', 'en')).toBe('-€1,234.50');
    });

    it('are rounded from their exact digits, half away from zero', () => {
        // As a floating-point number 1.005 is a little less than 1.005 and would become 1.00.
        expect(formatDecimal('1.005', 'en', 2)).toBe('1.01');
        expect(formatDecimal('-1.005', 'en', 2)).toBe('-1.01');
        expect(formatDecimal('9007199254740993.10', 'en', 2)).toBe('9,007,199,254,740,993.10');
    });

    it('zero, negative and missing are three different things', () => {
        expect(formatEur('0', 'en')).toBe('€0.00');
        expect(formatEur('-0.001', 'en')).toBe('€0.00');
        expect(formatEur(null, 'en')).toBe(MISSING);
    });

    it.each(['', 'NaN', '1e3', '1,5', ' 1'])('refuses %p, which is not a decimal', (text) => expect(() => formatDecimal(text, 'bg', 2)).toThrow(TypeError));
});

describe('moments', () => {
    // The clock in Sofia goes from 03:59 back to 03:00 on 31 October 2027.
    const evening = new Date('2027-01-05T22:30:00Z');

    it('are shown in Sofia, also when it is another day in UTC', () => {
        expect(plain(formatMoment(evening, 'dateTime', 'bg'))).toBe('06.01.2027 г., 00:30');
        expect(formatMoment(evening, 'dateLong', 'en')).toBe('6 January 2027');
        expect(plain(formatMoment(evening, 'month', 'bg'))).toBe('януари 2027 г.');
    });

    it('both hours of the change in October read 03', () => {
        expect(formatMoment(new Date('2027-10-31T00:30:00Z'), 'time', 'bg').replace(/ ч\.$/, '')).toBe('03:30');
        expect(formatMoment(new Date('2027-10-31T01:30:00Z'), 'time', 'bg').replace(/ ч\.$/, '')).toBe('03:30');
    });
});

it('names are sorted as a Bulgarian reads them', () => {
    expect(['Поле 10', 'ясен', 'Поле 2', 'Ъгъл', 'Аврора', 'поле 1'].sort(compareNames)).toEqual(['Аврора', 'поле 1', 'Поле 2', 'Поле 10', 'Ъгъл', 'ясен']);
});
