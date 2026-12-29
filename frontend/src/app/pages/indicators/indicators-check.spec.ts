import template from '../../../../public/seed/plan-template.json';
import { PlanData } from '../../core/models/plan-data';
import { indicatorsCheck } from './indicators-check';

/** Plan de ejemplo con las estrategias elegidas y los indicadores descartados que se indican. */
const planWith = (strategies: string[], discarded: string[] = []): PlanData => {
  const plan = structuredClone(template) as PlanData;
  plan.strategies.forEach((s) => (s.selected = strategies.includes(s.id)));
  plan.indicators.forEach((i) => (i.selected = !discarded.includes(i.id)));
  return plan;
};

describe('indicatorsCheck', () => {
  it('pide 1 o 2 indicadores por estrategia elegida', () => {
    // E01 tiene I01, I02 e I11; E05 solo I06.
    expect(indicatorsCheck(() => planWith(['E01', 'E05'], ['I06'])).errors()).toEqual([
      'E01: deja 1 o 2 indicadores (ahora hay 3).',
      'E05: deja 1 o 2 indicadores (ahora hay 0).',
    ]);
    expect(indicatorsCheck(() => planWith(['E01', 'E05'], ['I11'])).errors()).toEqual([]);
  });

  it('lista los campos sin completar solo de los indicadores elegidos', () => {
    const plan = planWith(['E01'], ['I11']);
    const [i01, i02] = plan.indicators;
    Object.assign(i01, { baseline: '', targets: ['1', '', '3'], responsible: '' });
    Object.assign(i02, { type: '' });
    plan.indicators.find((i) => i.id === 'I11')!.baseline = '';

    expect(indicatorsCheck(() => plan).pending()).toEqual([
      'I01: falta línea base, meta 2028, responsable',
      'I02: falta tipo',
    ]);
  });

  it('resume los indicadores elegidos', () => {
    expect(indicatorsCheck(() => planWith(['E05'])).summary()).toBe('Elegiste 1 indicador.');
    expect(indicatorsCheck(() => planWith(['E01'], ['I11'])).summary()).toBe(
      'Elegiste 2 indicadores.',
    );
  });
});
