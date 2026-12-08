import { test, expect } from 'vitest';
import { closeTarget } from './usePanel.js';

test('closing returns to the house the way you came', () => {
  expect(closeTarget({ back: '/' })).toBe('back');
  expect(closeTarget({ back: '/blog' })).toBe('home');
  expect(closeTarget({ back: null })).toBe('home');
  expect(closeTarget(null)).toBe('home');
});
