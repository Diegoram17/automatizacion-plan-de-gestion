import { rowSpans } from './row-spans';

describe('rowSpans', () => {
  it('combina solo los valores repetidos en filas seguidas', () => {
    expect(rowSpans(['a', 'a', 'b', 'a'])).toEqual([2, 0, 1, 1]);
  });

  it('devuelve una lista vacía si no hay filas', () => {
    expect(rowSpans([])).toEqual([]);
  });
});
