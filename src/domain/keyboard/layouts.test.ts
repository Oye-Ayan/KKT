import { describe, expect, it } from 'vitest';
import { getLayoutKeyCodes, KEYBOARD_LAYOUTS, LAYOUT_ORDER, resolveKeyLabel } from './layouts';

describe('keyboard layouts mathematical geometry', () => {
  for (const layoutId of LAYOUT_ORDER) {
    it(`has zero overlapping cells and valid grid bounds for ${layoutId}`, () => {
      const spec = KEYBOARD_LAYOUTS[layoutId];
      const occupied = new Set<string>();
      let count = 0;

      for (const zone of spec.zones) {
        for (const key of zone.keys) {
          count += 1;
          const rowSpan = key.rowSpan ?? 1;
          expect(key.colStart).toBeGreaterThanOrEqual(1);
          expect(key.colStart + key.colSpan - 1).toBeLessThanOrEqual(zone.columns);
          expect(key.rowStart).toBeGreaterThanOrEqual(1);
          expect(key.rowStart + rowSpan - 1).toBeLessThanOrEqual(zone.rows);

          for (let r = key.rowStart; r < key.rowStart + rowSpan; r += 1) {
            for (let c = key.colStart; c < key.colStart + key.colSpan; c += 1) {
              const cellId = `${zone.id}:${r}:${c}`;
              expect(occupied.has(cellId), `Overlap at ${cellId} for ${key.code}`).toBe(false);
              occupied.add(cellId);
            }
          }
        }
      }

      expect(count).toBe(spec.keyCount);
      expect(getLayoutKeyCodes(layoutId).size).toBe(spec.keyCount);
    });
  }

  it('resolves OS-specific key legends cleanly', () => {
    const fullMain = KEYBOARD_LAYOUTS.full.zones[0]!;
    const enterKey = fullMain.keys.find((k) => k.code === 'Enter')!;
    const letterA = fullMain.keys.find((k) => k.code === 'KeyA')!;

    expect(resolveKeyLabel(enterKey, 'windows')).toBe('Enter');
    expect(resolveKeyLabel(enterKey, 'mac')).toBe('Return');
    expect(resolveKeyLabel(letterA, 'mac')).toBe('A');
  });
});
