import { expect, it } from 'vitest';
import { distribution } from './FlightDiagnostics';

it('reports frame outliers instead of hiding them in average FPS', () => {
  const values = [...Array(95).fill(16.67),...Array(4).fill(40),250];
  const report = distribution(values);
  expect(report.medianMs).toBe(16.67); expect(report.p95Ms).toBe(16.67);
  expect(report.p99Ms).toBe(40); expect(report.maxMs).toBe(250);
  expect(report.over33ms).toBe(5); expect(report.over50ms).toBe(1);
  expect(distribution([]).count).toBe(0);
});
