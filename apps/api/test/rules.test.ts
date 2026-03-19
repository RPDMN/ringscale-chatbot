import { expect, test } from 'vitest';
import { processRules } from '../src/services/rules';

test('rules: basic greeting', () => {
  expect(processRules('hi')).toBe('Hello! How can we help you today?');
  expect(processRules('Hello ')).toBe('Hello! How can we help you today?');
});

test('rules: pricing', () => {
  expect(processRules('pricing')).toBe('Our basic plan starts at $10/month.');
});

test('rules: unmatched', () => {
  expect(processRules('something else')).toBeNull();
});

test('rules: human handoff', () => {
  expect(processRules('human')).toBe('Transferring you to a human agent...');
});
