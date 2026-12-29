import template from '../../../../public/seed/plan-template.json';
import { PlanData } from '../../core/models/plan-data';
import { objectiveRows, objectivesCheck } from './objectives-check';

/** Plan de ejemplo con solo las estrategias y las redacciones indicadas elegidas. */
const planWith = (...ids: string[]): PlanData => {
  const plan = structuredClone(template) as PlanData;
  [...plan.strategies, ...plan.objectives].forEach(
    (item) => (item.selected = ids.includes(item.id)),
  );
  return plan;
};

describe('objectiveRows', () => {
  it('junta en una fila las estrategias elegidas del mismo objetivo de la organización', () => {
    // E07 y E09 contribuyen a OER06; E01, a OER01.
    const rows = objectiveRows(planWith('E07', 'E09', 'E01'));

    expect(rows.map((r) => [r.target.code, r.strategies.map((s) => s.id)])).toEqual([
      ['OER01', ['E01']],
      ['OER06', ['E07', 'E09']],
    ]);
    expect(rows[1].options.map((o) => o.id)).toEqual(['OB11', 'OB12']);
  });
});

describe('objectivesCheck', () => {
  it('pide una redacción por cada fila que no la tiene', () => {
    expect(objectivesCheck(() => planWith('E01', 'E02', 'E07', 'OB01')).errors()).toEqual([
      'Elige un objetivo de la unidad para OER02.',
      'Elige un objetivo de la unidad para OER06.',
    ]);
    expect(objectivesCheck(() => planWith('E01', 'OB01')).errors()).toEqual([]);
  });

  it('resume en singular y plural, sin contar redacciones de filas que ya no se muestran', () => {
    expect(objectivesCheck(() => planWith('E01', 'OB01', 'OB03')).summary()).toBe(
      'Elegiste 1 objetivo de la unidad.',
    );
    expect(objectivesCheck(() => planWith('E01', 'E02', 'OB01', 'OB03')).summary()).toBe(
      'Elegiste 2 objetivos de la unidad.',
    );
  });
});
