/**
 * Filas que ocupa cada celda de una columna al combinar los valores repetidos seguidos.
 * Devuelve 0 en las filas que quedan cubiertas: ['a', 'a', 'b'] da [2, 0, 1].
 */
export function rowSpans(keys: string[]): number[] {
  const spans = keys.map(() => 0);
  let start = 0;
  keys.forEach((key, i) => {
    if (key !== keys[start]) {
      start = i;
    }
    spans[start]++;
  });
  return spans;
}
