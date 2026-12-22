import template from '../../../../public/seed/plan-template.json';
import { PlanData } from '../../core/models/plan-data';
import { fodaCheck } from './foda-check';

describe('fodaCheck', () => {
  /** Plan de ejemplo con solo los factores indicados elegidos. */
  const planWith = (...ids: string[]): PlanData => {
    const plan = structuredClone(template) as PlanData;
    plan.factors.forEach((f) => (f.selected = ids.includes(f.id)));
    return plan;
  };

  it('pide al menos una opción de cada tipo que falta', () => {
    expect(fodaCheck(() => planWith('F1', 'O1')).errors()).toEqual([
      'Elige al menos una opción en Debilidades.',
      'Elige al menos una opción en Amenazas.',
    ]);
  });

  it('no tiene errores con al menos un factor de cada tipo', () => {
    expect(fodaCheck(() => planWith('F1', 'D1', 'O1', 'A1')).errors()).toEqual([]);
  });

  it('resume los factores elegidos en singular y plural', () => {
    expect(fodaCheck(() => planWith('F1', 'F2', 'D1', 'O1', 'O2', 'O3')).summary()).toBe(
      'Elegiste 2 fortalezas, 1 debilidad, 3 oportunidades y 0 amenazas.',
    );
  });
});
