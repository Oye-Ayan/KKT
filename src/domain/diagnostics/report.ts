import { getLayoutKeyCodes } from '../keyboard/layouts';
import type { KeyboardLayoutSpec, OsLegendMode } from '../keyboard/types';
import { computeSummary } from './engine';
import type { DiagnosticSessionState, GeneratedReport, ReportFormat } from './types';

function escapeCsvCell(value: string | number | boolean | null): string {
  if (value === null) return '';
  const text = String(value);
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

/**
 * Generates portable diagnostic reports in TXT, JSON, or CSV format from pure session state.
 */
export function generateSessionReport(
  state: DiagnosticSessionState,
  layout: KeyboardLayoutSpec,
  osMode: OsLegendMode,
  format: ReportFormat,
  generatedAt: Date = new Date(),
): GeneratedReport {
  const layoutCodes = getLayoutKeyCodes(layout.id);
  const summary = computeSummary(state, layoutCodes);
  const dateStamp = generatedAt.toISOString().slice(0, 10);

  if (format === 'json') {
    const payload = {
      instrument: 'KKT — Keyboard Key Tester',
      generatedAt: generatedAt.toISOString(),
      layout: { id: layout.id, name: layout.name, totalKeys: summary.totalInLayout },
      osLegendMode: osMode,
      chatterThresholdMs: state.chatterThresholdMs,
      summary: {
        totalPresses: summary.totalPresses,
        testedInLayout: summary.testedInLayout,
        coveragePercent: summary.coveragePercent,
        peakNkro: summary.peakNkro,
        averageHoldMs: summary.averageHoldMs,
        totalChatterEvents: summary.totalChatterEvents,
        chatterKeys: summary.chatterKeyCodes,
      },
      perKeyTelemetry: Array.from(state.keyStats.values()),
      eventTrace: state.history,
    };

    return {
      filename: `kkt-diagnostic-${layout.id}-${dateStamp}.json`,
      mimeType: 'application/json;charset=utf-8',
      content: JSON.stringify(payload, null, 2),
    };
  }

  if (format === 'csv') {
    const header = [
      'seq',
      'timestamp',
      'key',
      'code',
      'location',
      'modifiers',
      'hold_ms',
      'chatter',
      'bounce_delta_ms',
    ].join(',');

    const rows = state.history.map((item) =>
      [
        item.id,
        item.wallClockIso,
        item.keyLabel,
        item.code,
        item.location,
        item.modifiers,
        item.holdDurationMs,
        item.isChatter,
        item.bounceDeltaMs,
      ]
        .map(escapeCsvCell)
        .join(','),
    );

    return {
      filename: `kkt-diagnostic-${layout.id}-${dateStamp}.csv`,
      mimeType: 'text/csv;charset=utf-8',
      content: [header, ...rows].join('\n'),
    };
  }

  // Plain-text human-readable bench sheet
  const lines = [
    'KKT — KEYBOARD DIAGNOSTIC REPORT',
    '============================================================',
    `Generated      : ${generatedAt.toISOString()}`,
    `Layout         : ${layout.name} (${osMode === 'mac' ? 'macOS' : 'Windows'} legends)`,
    `Coverage       : ${summary.testedInLayout} / ${summary.totalInLayout} keys (${summary.coveragePercent}%)`,
    `Total Presses  : ${summary.totalPresses}`,
    `Peak NKRO      : ${summary.peakNkro} simultaneous keys`,
    `Avg Hold Time  : ${summary.averageHoldMs !== null ? `${summary.averageHoldMs} ms` : 'N/A'}`,
    `Switch Chatter : ${summary.totalChatterEvents} bounce events (< ${state.chatterThresholdMs} ms)`,
    ...(summary.chatterKeyCodes.length > 0
      ? [`Flagged Keys   : ${summary.chatterKeyCodes.join(', ')}`]
      : []),
    '',
    'EVENT TRACE',
    '------------------------------------------------------------',
    ...(state.history.length === 0
      ? ['No keystrokes recorded during this session.']
      : state.history.map((item) => {
          const seq = String(item.id).padStart(3, '0');
          const hold = item.holdDurationMs !== null ? `${item.holdDurationMs}ms` : 'held';
          const flag = item.isChatter ? `  [CHATTER ${item.bounceDeltaMs}ms]` : '';
          return `#${seq}  ${item.wallClockIso.slice(11, 23)}  ${item.keyLabel.padEnd(10)}  ${item.code.padEnd(15)}  ${item.location.padEnd(8)}  hold:${hold.padStart(6)}  mods:${item.modifiers}${flag}`;
        })),
  ];

  return {
    filename: `kkt-diagnostic-${layout.id}-${dateStamp}.txt`,
    mimeType: 'text/plain;charset=utf-8',
    content: lines.join('\n'),
  };
}
