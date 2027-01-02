import { FACTOR_NAMES, selectedFactors } from '../../pages/foda/foda-check';
import { QUADRANT_NAMES, quadrantOf } from '../../pages/strategies/strategies-check';
import { CATALOG, PERIOD_YEARS } from '../catalog';
import { FactorType, PlanData } from '../models/plan-data';
import { initiativeRows, scorecardRows, strategyRows } from '../plan-rows';
import { rowSpans } from '../row-spans';
import { Cell, Merge, Sheet, STYLE } from './xlsx';

const PERIOD = `${PERIOD_YEARS[0]}-${PERIOD_YEARS.at(-1)}`;

/** Columna de una hoja, con la forma de sacar su valor de cada fila. */
interface Column<T> {
  header: string;
  width: number;
  value: (row: T) => string | undefined;
  style?: number;
  /** Convierte en número los valores numéricos, para poder calcular con ellos. */
  numeric?: boolean;
  /** Si está, combina las celdas de las filas seguidas que tienen la misma clave. */
  key?: (row: T) => string;
}

/**
 * Número si el texto lo es sin ambigüedad; si no, el mismo texto.
 * "1,200" queda como texto: puede ser mil doscientos o uno con dos décimas.
 */
export function toNumber(text: string): string | number {
  return /^-?\d{1,15}([.,]\d{1,2})?$/.test(text.trim()) ? Number(text.replace(',', '.')) : text;
}

const heading = (title: string): Cell[][] => [
  [{ value: title, style: STYLE.title }],
  [{ value: `Plan de gestión ${PERIOD}`, style: STYLE.subtitle }],
  [],
];

/** Hoja con título, encabezados y una fila por elemento. */
function tableSheet<T>(name: string, title: string, columns: Column<T>[], items: T[]): Sheet {
  const rows = [
    ...heading(title),
    columns.map(({ header }) => ({ value: header, style: STYLE.header })),
  ];
  const first = rows.length;
  const merges = columns.flatMap(({ key }, col) =>
    key
      ? rowSpans(items.map(key)).flatMap((span, i) =>
          span > 1
            ? [{ fromRow: first + i, toRow: first + i + span - 1, fromCol: col, toCol: col }]
            : [],
        )
      : [],
  );
  for (const item of items) {
    rows.push(
      columns.map(({ value, style, numeric }) => {
        const text = value(item) ?? '';
        return { value: numeric ? toNumber(text) : text, style: style ?? STYLE.text };
      }),
    );
  }
  return { name, widths: columns.map((c) => c.width), rows, merges };
}

/** Matriz FODA: internos arriba y externos abajo. */
function fodaSheet(plan: PlanData): Sheet {
  const rows = heading('Análisis FODA');
  const merges: Merge[] = [];
  const pairs: [FactorType, FactorType][] = [
    ['F', 'D'],
    ['O', 'A'],
  ];
  for (const pair of pairs) {
    const lists = pair.map((type) => selectedFactors(plan, type));
    const row = rows.length;
    merges.push(
      { fromRow: row, toRow: row, fromCol: 0, toCol: 1 },
      { fromRow: row, toRow: row, fromCol: 2, toCol: 3 },
    );
    rows.push(
      pair.flatMap((type) => [
        { value: FACTOR_NAMES[type], style: STYLE.header },
        { value: '', style: STYLE.header },
      ]),
    );
    for (let i = 0; i < Math.max(...lists.map((list) => list.length)); i++) {
      rows.push(
        lists.flatMap((list) => [
          { value: list[i]?.id ?? '', style: STYLE.bold },
          { value: list[i]?.description ?? '', style: STYLE.text },
        ]),
      );
    }
    rows.push([]);
  }
  return { name: 'FODA', widths: [8, 60, 8, 60], rows, merges };
}

/** Las 6 hojas del plan, solo con lo elegido. Lo que falta queda en blanco para llenarlo. */
export function planSheets(plan: PlanData): Sheet[] {
  type Strategic = ReturnType<typeof strategyRows>[number];
  type Score = ReturnType<typeof scorecardRows>[number];
  type Action = ReturnType<typeof initiativeRows>[number];
  type Base = Pick<Strategic, 'target' | 'objective'>;

  const { bold, center } = STYLE;
  const code = (row: Base) => row.target.code;
  const objectives: Column<Base>[] = [
    { header: 'Código', width: 10, value: code, style: bold, key: code },
    {
      header: 'Objetivo de la organización',
      width: 36,
      value: (r) => r.target.description,
      key: code,
    },
    {
      header: `Objetivo de la unidad ${PERIOD}`,
      width: 42,
      value: (r) => r.objective?.description,
      key: code,
    },
  ];
  const strategyId = (row: Pick<Strategic, 'strategy'>) => row.strategy.id;
  const strategy: Column<Pick<Strategic, 'strategy'>>[] = [
    { header: 'Cód. estrategia', width: 11, value: strategyId, style: bold, key: strategyId },
    { header: 'Estrategia', width: 50, value: (r) => r.strategy.description, key: strategyId },
  ];
  const indicator: Column<Pick<Score, 'indicator'>>[] = [
    { header: 'Cód. indicador', width: 11, value: (r) => r.indicator?.id, style: bold },
    { header: 'Indicador', width: 36, value: (r) => r.indicator?.name },
  ];
  const targets: Column<Pick<Score, 'indicator'>>[] = [
    {
      header: 'Línea base',
      width: 13,
      value: (r) => r.indicator?.baseline,
      style: center,
      numeric: true,
    },
    ...PERIOD_YEARS.map((year, i) => ({
      header: `Meta ${year}`,
      width: 13,
      value: (r: Pick<Score, 'indicator'>) => r.indicator?.targets[i],
      style: center,
      numeric: true,
    })),
  ];
  const responsible: Column<Pick<Score, 'indicator'>> = {
    header: 'Responsable',
    width: 26,
    value: (r) => r.indicator?.responsible,
  };

  const strategies = plan.strategies.filter((s) => s.selected);
  const scores = scorecardRows(plan);
  const actions: Action[] = initiativeRows(plan);
  const indicatorId = (row: Action) => row.indicator.id;
  const perspective = (row: Base) => row.target.perspective;

  return [
    fodaSheet(plan),
    tableSheet(
      'Estrategias',
      'Estrategias',
      [
        { header: 'Código', width: 9, value: (s) => s.id, style: bold },
        {
          header: 'Cuadrante',
          width: 20,
          value: (s) => {
            const quadrant = quadrantOf(s, plan.factors);
            return `${quadrant} · ${QUADRANT_NAMES[quadrant]}`;
          },
        },
        { header: 'Factores cruzados', width: 20, value: (s) => s.factorIds.join(', ') },
        { header: 'Estrategia', width: 70, value: (s) => s.description },
        {
          header: 'Objetivo de la organización',
          width: 45,
          value: (s) => {
            const target = CATALOG.objectives.find((o) => o.code === s.objectiveCode);
            return target && `${target.code} · ${target.description}`;
          },
        },
      ],
      strategies,
    ),
    tableSheet<Strategic>(
      'Objetivos',
      'Objetivos',
      [...objectives, ...strategy],
      strategyRows(plan),
    ),
    tableSheet<Score>(
      'Indicadores y metas',
      'Indicadores y metas',
      [
        ...strategy,
        ...indicator,
        { header: 'Fórmula de cálculo', width: 42, value: (r) => r.indicator?.formula },
        { header: 'Unidad', width: 15, value: (r) => r.indicator?.unit, style: center },
        { header: 'Tipo', width: 12, value: (r) => r.indicator?.type, style: center },
        ...targets,
        responsible,
      ],
      scores,
    ),
    tableSheet<Action>(
      'Iniciativas estratégicas',
      'Iniciativas estratégicas',
      [
        ...strategy,
        ...indicator.map((column) => ({ ...column, key: indicatorId })),
        { header: 'Cód. iniciativa', width: 11, value: (r) => r.initiative?.id, style: bold },
        { header: 'Iniciativa', width: 50, value: (r) => r.initiative?.name },
        { header: 'Responsable', width: 26, value: (r) => r.initiative?.responsible },
        ...PERIOD_YEARS.map((year, i) => ({
          header: year,
          width: 8,
          value: (r: Action) => (r.initiative?.years[i] ? 'Sí' : ''),
          style: center,
        })),
      ],
      actions,
    ),
    tableSheet<Score>(
      'Cuadro de mando',
      'Cuadro de mando integral',
      [
        { header: 'Perspectiva', width: 17, value: perspective, style: bold, key: perspective },
        ...objectives,
        ...strategy,
        ...indicator,
        ...targets,
        responsible,
      ],
      scores,
    ),
  ];
}
