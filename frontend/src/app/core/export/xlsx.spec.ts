import { buildXlsx, columnName, Sheet, STYLE } from './xlsx';
import { crc32 } from './zip';

/** Lee los archivos de un ZIP sin compresión y comprueba su suma de verificación. */
export function unzip(bytes: Uint8Array): Record<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset);
  const files: Record<string, string> = {};
  let offset = 0;
  while (view.getUint32(offset, true) === 0x04034b50) {
    const size = view.getUint32(offset + 18, true);
    const start = offset + 30 + view.getUint16(offset + 26, true);
    const data = bytes.slice(start, start + size);
    expect(view.getUint32(offset + 14, true)).toBe(crc32(data));
    files[new TextDecoder().decode(bytes.slice(offset + 30, start))] = new TextDecoder().decode(
      data,
    );
    offset = start + size;
  }
  return files;
}

describe('buildXlsx', () => {
  const sheet = (value: string | number): Sheet => ({
    name: 'Hoja & más',
    widths: [10],
    rows: [[{ value, style: STYLE.text }]],
    merges: [],
  });
  const firstCell = (value: string | number) => {
    const xml = unzip(buildXlsx([sheet(value)]))['xl/worksheets/sheet1.xml'];
    return new DOMParser().parseFromString(xml, 'application/xml').querySelector('c')!;
  };

  it('calcula el CRC-32 estándar', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });

  it('conserva tildes, ñ y caracteres especiales', () => {
    const text = 'Año: señal <ágil> & "única" × 100 ✓ 🍗';
    expect(firstCell(text).textContent).toBe(text);
  });

  it('quita los caracteres de control, que dañarían el archivo', () => {
    expect(firstCell('a\u0000b\u000bc\nd').textContent).toBe('abc\nd');
  });

  it('guarda los números como números y el resto como texto', () => {
    expect(firstCell(12.5).querySelector('v')?.textContent).toBe('12.5');
    expect(firstCell('=1+1').getAttribute('t')).toBe('inlineStr');
  });

  it('nombra las columnas', () => {
    expect([0, 25, 26, 51, 52, 702].map(columnName)).toEqual(['A', 'Z', 'AA', 'AZ', 'BA', 'AAA']);
  });
});
