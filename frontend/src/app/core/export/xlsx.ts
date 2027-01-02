import { zip } from './zip';

/** Estilos de celda. El valor es su posición en `cellXfs`, dentro de `STYLES`. */
export const STYLE = {
  title: 1,
  subtitle: 2,
  header: 3,
  text: 4,
  bold: 5,
  center: 6,
} as const;

export interface Cell {
  value: string | number;
  style: number;
}

/** Rango combinado, con filas y columnas desde 0. */
export interface Merge {
  fromRow: number;
  toRow: number;
  fromCol: number;
  toCol: number;
}

export interface Sheet {
  name: string;
  /** Ancho de cada columna, en caracteres. */
  widths: number[];
  rows: Cell[][];
  merges: Merge[];
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const MAIN_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PACKAGE_NS = 'http://schemas.openxmlformats.org/package/2006';
const CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

const side = (name: string) => `<${name} style="thin"><color rgb="FFBFC7CE"/></${name}>`;
const font = (size: number, color: string, mark = '') =>
  `<font>${mark}<sz val="${size}"/><color rgb="${color}"/><name val="Arial"/></font>`;
const boxed = (fontId: number, fillId: number, align: string) =>
  `<xf numFmtId="0" fontId="${fontId}" fillId="${fillId}" borderId="1" xfId="0" applyFont="1" ` +
  `applyFill="1" applyBorder="1" applyAlignment="1"><alignment ${align} wrapText="1"/></xf>`;

const STYLES =
  `${XML}<styleSheet xmlns="${MAIN_NS}">` +
  '<fonts count="5">' +
  font(10, 'FF1F2933') +
  font(14, 'FF1F6F5C', '<b/>') +
  font(9, 'FF7B8794', '<i/>') +
  font(10, 'FFFFFFFF', '<b/>') +
  font(10, 'FF1F2933', '<b/>') +
  '</fonts>' +
  // Excel reserva los dos primeros rellenos.
  '<fills count="3"><fill><patternFill patternType="none"/></fill>' +
  '<fill><patternFill patternType="gray125"/></fill>' +
  '<fill><patternFill patternType="solid"><fgColor rgb="FF1F6F5C"/></patternFill></fill></fills>' +
  '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' +
  `<border>${['left', 'right', 'top', 'bottom'].map(side).join('')}<diagonal/></border></borders>` +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="7">' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  boxed(3, 2, 'horizontal="center" vertical="center"') +
  boxed(0, 0, 'vertical="top"') +
  boxed(4, 0, 'vertical="top"') +
  boxed(0, 0, 'horizontal="center" vertical="top"') +
  '</cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
  '</styleSheet>';

/** Escapa el texto y quita los caracteres de control, que el XML no admite. */
function escapeXml(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Letra de una columna desde 0: 0 es A, 26 es AA. */
export function columnName(index: number): string {
  const last = String.fromCharCode(65 + (index % 26));
  return index < 26 ? last : columnName(Math.floor(index / 26) - 1) + last;
}

const reference = (row: number, col: number) => `${columnName(col)}${row + 1}`;

function cellXml({ value, style }: Cell, ref: string): string {
  if (value === '') {
    return `<c r="${ref}" s="${style}"/>`;
  }
  return typeof value === 'number'
    ? `<c r="${ref}" s="${style}"><v>${value}</v></c>`
    : `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

/** Líneas que ocupa un texto en una columna; deja margen porque las palabras no se parten. */
const lineCount = (value: string | number, width: number) =>
  String(value)
    .split('\n')
    .reduce((sum, line) => sum + Math.max(1, Math.ceil((line.length * 1.1) / width)), 0);

/** Alto de cada fila. Excel no lo ajusta solo en las celdas combinadas: su texto se reparte. */
function rowHeights({ rows, widths, merges }: Sheet): number[] {
  const lines = rows.map(() => 1);
  rows.forEach((row, r) =>
    row.forEach(({ value, style }, c) => {
      if (style === STYLE.title || style === STYLE.subtitle) {
        return; // se extienden sobre las columnas vecinas
      }
      const merge = merges.find((m) => m.fromRow === r && m.fromCol === c);
      const span = merge ? merge.toRow - r + 1 : 1;
      const needed = lineCount(value, widths[c]) / span;
      for (let i = r; i < r + span; i++) {
        lines[i] = Math.max(lines[i], needed);
      }
    }),
  );
  // 409 puntos es el alto máximo que admite Excel.
  return lines.map((count) => Math.min(409, Math.ceil(count * 14.5 + 6)));
}

function sheetXml(sheet: Sheet): string {
  const heights = rowHeights(sheet);
  const cols = sheet.widths
    .map((width, i) => `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`)
    .join('');
  const rows = sheet.rows
    .map(
      (row, r) =>
        `<row r="${r + 1}" ht="${heights[r]}" customHeight="1">` +
        row.map((cell, c) => cellXml(cell, reference(r, c))).join('') +
        '</row>',
    )
    .join('');
  const merges = sheet.merges
    .map(
      (m) => `<mergeCell ref="${reference(m.fromRow, m.fromCol)}:${reference(m.toRow, m.toCol)}"/>`,
    )
    .join('');
  return (
    `${XML}<worksheet xmlns="${MAIN_NS}"><cols>${cols}</cols><sheetData>${rows}</sheetData>` +
    (merges && `<mergeCells count="${sheet.merges.length}">${merges}</mergeCells>`) +
    '</worksheet>'
  );
}

/** Genera el contenido de un archivo .xlsx: un ZIP con un XML por hoja. */
export function buildXlsx(sheets: Sheet[]): Uint8Array<ArrayBuffer> {
  const stylesId = sheets.length + 1;
  const override = (path: string, type: string) =>
    `<Override PartName="/xl/${path}" ContentType="${CONTENT_TYPE}.${type}+xml"/>`;
  const relationship = (id: number, type: string, target: string) =>
    `<Relationship Id="rId${id}" Type="${REL_NS}/${type}" Target="${target}"/>`;
  const relationships = (content: string) =>
    `${XML}<Relationships xmlns="${PACKAGE_NS}/relationships">${content}</Relationships>`;

  return zip([
    {
      path: '[Content_Types].xml',
      content:
        `${XML}<Types xmlns="${PACKAGE_NS}/content-types">` +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        override('workbook.xml', 'sheet.main') +
        override('styles.xml', 'styles') +
        sheets.map((_, i) => override(`worksheets/sheet${i + 1}.xml`, 'worksheet')).join('') +
        '</Types>',
    },
    {
      path: '_rels/.rels',
      content: relationships(relationship(1, 'officeDocument', 'xl/workbook.xml')),
    },
    {
      path: 'xl/workbook.xml',
      content:
        `${XML}<workbook xmlns="${MAIN_NS}" xmlns:r="${REL_NS}"><sheets>` +
        sheets
          .map(
            ({ name }, i) =>
              `<sheet name="${escapeXml(name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`,
          )
          .join('') +
        '</sheets></workbook>',
    },
    {
      path: 'xl/_rels/workbook.xml.rels',
      content: relationships(
        sheets
          .map((_, i) => relationship(i + 1, 'worksheet', `worksheets/sheet${i + 1}.xml`))
          .join('') + relationship(stylesId, 'styles', 'styles.xml'),
      ),
    },
    { path: 'xl/styles.xml', content: STYLES },
    ...sheets.map((sheet, i) => ({
      path: `xl/worksheets/sheet${i + 1}.xml`,
      content: sheetXml(sheet),
    })),
  ]);
}
