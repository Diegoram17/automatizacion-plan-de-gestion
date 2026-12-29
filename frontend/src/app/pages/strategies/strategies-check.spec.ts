import template from '../../../../public/seed/plan-template.json';
import { PlanData } from '../../core/models/plan-data';
import { isEligible, quadrantOf, strategiesCheck } from './strategies-check';

/** Plan de ejemplo con solo los factores y las estrategias indicados elegidos. */
const planWith = (...ids: string[]): PlanData => {
  const plan = structuredClone(template) as PlanData;
  [...plan.factors, ...plan.strategies].forEach((item) => (item.selected = ids.includes(item.id)));
  return plan;
};

/** E04 cruza F4, D4 y A1 (cuadrantes FA y DA). */
const e04 = (plan: PlanData) => plan.strategies.find((s) => s.id === 'E04')!;

describe('isEligible', () => {
  it.each([
    [['F4', 'A1'], true],
    [['D4', 'A1'], true],
    [['F4', 'D4'], false],
    [['A1'], false],
    [['F1', 'O1'], false],
    [[], false],
  ])('con los factores %j devuelve %s', (ids, expected) => {
    const plan = planWith(...ids);
    expect(isEligible(e04(plan), plan.factors)).toBe(expected);
  });
});

describe('quadrantOf', () => {
  it.each([
    [['F4', 'A1'], 'FA'],
    [['D4', 'A1'], 'DA'],
    [['F4', 'D4', 'A1'], 'FA'],
    [[], 'FA'],
  ])('con los factores %j devuelve %s', (ids, expected) => {
    const plan = planWith(...ids);
    expect(quadrantOf(e04(plan), plan.factors)).toBe(expected);
  });
});

describe('strategiesCheck', () => {
  it('pide al menos una estrategia', () => {
    expect(strategiesCheck(() => planWith()).errors()).toEqual(['Elige al menos una estrategia.']);
    expect(strategiesCheck(() => planWith('E01')).errors()).toEqual([]);
  });

  it('resume las estrategias elegidas en singular y plural', () => {
    expect(strategiesCheck(() => planWith('E01')).summary()).toBe('Elegiste 1 estrategia.');
    expect(strategiesCheck(() => planWith('E01', 'E02')).summary()).toBe('Elegiste 2 estrategias.');
  });
});
