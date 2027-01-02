/** Archivo de texto dentro del ZIP. */
export interface ZipEntry {
  path: string;
  content: string;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let bit = 0; bit < 8; bit++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return c >>> 0;
});

/** Suma de verificación que el formato ZIP exige para cada archivo. */
export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Escribe campos seguidos, cada uno como [valor, tamaño en bytes], en little-endian. */
function record(fields: [number, 2 | 4][]): Uint8Array {
  const view = new DataView(new ArrayBuffer(fields.reduce((sum, [, size]) => sum + size, 0)));
  let offset = 0;
  for (const [value, size] of fields) {
    if (size === 2) {
      view.setUint16(offset, value, true);
    } else {
      view.setUint32(offset, value, true);
    }
    offset += size;
  }
  return new Uint8Array(view.buffer);
}

function concat(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

/** Empaqueta los archivos en un ZIP sin compresión. */
export function zip(entries: ZipEntry[]): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const files: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const name = encoder.encode(entry.path);
    const data = encoder.encode(entry.content);
    // Campos que se repiten en la cabecera del archivo y en el directorio.
    const common: [number, 2 | 4][] = [
      [20, 2], // versión necesaria para extraer
      [0x0800, 2], // nombres en UTF-8
      [0, 2], // sin compresión
      [0, 2], // hora
      [0x21, 2], // fecha fija: 1980-01-01
      [crc32(data), 4],
      [data.length, 4], // tamaño comprimido
      [data.length, 4], // tamaño original
      [name.length, 2],
      [0, 2], // sin campos extra
    ];
    const header = record([[0x04034b50, 4], ...common]);
    files.push(header, name, data);
    directory.push(
      record([
        [0x02014b50, 4],
        [20, 2], // versión que lo creó
        ...common,
        [0, 2], // sin comentario
        [0, 2], // disco
        [0, 2], // atributos internos
        [0, 4], // atributos externos
        [offset, 4], // dónde empieza el archivo
      ]),
      name,
    );
    offset += header.length + name.length + data.length;
  }

  const central = concat(directory);
  const end = record([
    [0x06054b50, 4],
    [0, 2],
    [0, 2],
    [entries.length, 2],
    [entries.length, 2],
    [central.length, 4],
    [offset, 4],
    [0, 2],
  ]);
  return concat([...files, central, end]);
}
