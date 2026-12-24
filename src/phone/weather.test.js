import { test, expect } from 'vitest';
import { describe as sky } from './weather.js';

test('weather codes read as the iPhone words them, by day and by night', () => {
  expect(sky(0, true)).toEqual({ label: 'Sunny', icon: 'sun' });
  expect(sky(0, false)).toEqual({ label: 'Clear', icon: 'moon' });
  expect(sky(2, true).icon).toBe('sun-cloud');
  expect(sky(63).label).toBe('Rain');
  expect(sky(81).label).toBe('Showers');
  expect(sky(95).icon).toBe('storm');
  expect(sky(999).label).toBe('Cloudy'); // an unknown code still says something
});
