import { describe, expect, it } from '@jest/globals';
import {
  escapeHtml,
  formatFrenchCurrency,
  formatFrenchDate,
  formatNumber,
  truncate,
} from '../formatters';

describe('formatFrenchCurrency', () => {
  it('formats an amount in EUR', () => {
    const result = formatFrenchCurrency(1234.56);
    expect(result).toContain('€');
    expect(result).toContain('234');
  });

  it('formats zero in EUR', () => {
    const result = formatFrenchCurrency(0);
    expect(result).toContain('0');
    expect(result).toContain('€');
  });
});

describe('formatFrenchDate', () => {
  it('formats a Date as DD/MM/YYYY', () => {
    expect(formatFrenchDate(new Date(2026, 0, 15))).toBe('15/01/2026');
  });

  it('formats an ISO string as DD/MM/YYYY', () => {
    expect(formatFrenchDate('2026-01-15T12:00:00')).toBe('15/01/2026');
  });
});

describe('formatNumber', () => {
  it('formats a number with 2 decimals by default', () => {
    expect(formatNumber(1234.5)).toContain('234');
  });
});

describe('truncate', () => {
  it('keeps short strings unchanged', () => {
    expect(truncate('court', 10)).toBe('court');
  });

  it('truncates long strings with an ellipsis', () => {
    const result = truncate('un texte beaucoup trop long', 10);
    expect(result.length).toBe(10);
    expect(result.endsWith('...')).toBe(true);
  });
});

describe('escapeHtml', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe(
      '&lt;script&gt;alert(1)&lt;/script&gt;',
    );
  });
});
