import { describe, expect, it } from 'vitest';
import { getLayoutSpec } from '../keyboard/layouts';
import { applyKeyDown, applyKeyUp, createInitialSession } from './engine';
import { generateSessionReport } from './report';

describe('generateSessionReport', () => {
  it('produces valid TXT, JSON, and CSV session reports', () => {
    let state = createInitialSession();
    state = applyKeyDown(state, {
      code: 'Space',
      key: ' ',
      location: 0,
      modifiers: { ctrl: false, alt: false, shift: true, meta: false },
      timestampMs: 100,
      wallClockIso: '2026-12-14T10:00:00.100Z',
    });
    state = applyKeyUp(state, { code: 'Space', timestampMs: 164 });

    const layout = getLayoutSpec('full');
    const fixedDate = new Date('2026-12-14T12:00:00.000Z');

    const txt = generateSessionReport(state, layout, 'windows', 'txt', fixedDate);
    expect(txt.filename).toBe('kkt-diagnostic-full-2026-12-14.txt');
    expect(txt.content).toContain('KKT — KEYBOARD DIAGNOSTIC REPORT');
    expect(txt.content).toContain('Space');
    expect(txt.content).toContain('hold:  64ms');

    const json = generateSessionReport(state, layout, 'mac', 'json', fixedDate);
    const parsed = JSON.parse(json.content);
    expect(parsed.osLegendMode).toBe('mac');
    expect(parsed.summary.totalPresses).toBe(1);
    expect(parsed.summary.averageHoldMs).toBe(64);

    const csv = generateSessionReport(state, layout, 'windows', 'csv', fixedDate);
    expect(csv.filename).toBe('kkt-diagnostic-full-2026-12-14.csv');
    expect(csv.content.split('\n')).toHaveLength(2);
    expect(csv.content).toContain('Space,Space,Standard,Shift,64,false,');
  });
});
