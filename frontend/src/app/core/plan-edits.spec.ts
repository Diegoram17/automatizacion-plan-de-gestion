import template from '../../../public/seed/plan-template.json';
import { Factor, Indicator, Initiative, PlanData, Strategy } from './models/plan-data';
import { crossOf, isCross, newId, removeItem } from './plan-edits';

const example = () => structuredClone(template) as PlanData;

/** Plan de ejemplo con una cadena de elementos propios: FP1 → EP1 → IP1 → NP1. */
const withCustom = (): PlanData => {
  const plan = example();
  plan.factors.push({ ...plan.factors[0], id: 'FP1', custom: true } as Factor);
  plan.strategies.push({
    ...plan.strategies[0],
    id: 'EP1',
    custom: true,
    factorIds: ['FP1', 'D1', 'O1'],
    quadrants: ['FO', 'DO'],
    origin: 'D1, FP1 × O1',
  } as Strategy);
  plan.indicators.push({
    ...plan.indicators[0],
    id: 'IP1',
    custom: true,
    strategyId: 'EP1',
  } as Indicator);
  plan.initiatives.push({
    ...plan.initiatives[0],
    id: 'NP1',
    custom: true,
    indicatorId: 'IP1',
  } as Initiative);
  return plan;
};

const ids = (list: { id: string }[]) => list.map((item) => item.id);

describe('newId', () => {
  it('numera los elementos propios sin chocar con los del ejemplo', () => {
    expect(newId(example(), 'strategies')).toBe('EP1');
    expect(newId(withCustom(), 'strategies')).toBe('EP2');
    expect(newId(withCustom(), 'factors', 'F')).toBe('FP2');
    expect(newId(withCustom(), 'factors', 'O')).toBe('OP1');
  });
});

describe('crossOf e isCross', () => {
  const { factors } = example();

  it('deriva los cuadrantes y el origen de los factores', () => {
    expect(crossOf(['A1', 'F4', 'D4'], factors)).toEqual({
      factorIds: ['F4', 'D4', 'A1'],
      quadrants: ['FA', 'DA'],
      origin: 'F4, D4 × A1',
    });
  });

  it('exige un factor interno y uno externo', () => {
    expect(isCross(['F1', 'O1'], factors)).toBe(true);
    expect(isCross(['F1', 'D1'], factors)).toBe(false);
    expect(isCross(['O1'], factors)).toBe(false);
  });
});

describe('removeItem', () => {
  it('no elimina los elementos del ejemplo', () => {
    const plan = withCustom();
    expect(removeItem(plan, 'strategies', 'E01')).toBe(plan);
  });

  it('al eliminar una estrategia elimina sus indicadores e iniciativas', () => {
    const plan = removeItem(withCustom(), 'strategies', 'EP1');
    expect(ids(plan.strategies)).toEqual(ids(example().strategies));
    expect(ids(plan.indicators)).toEqual(ids(example().indicators));
    expect(ids(plan.initiatives)).toEqual(ids(example().initiatives));
  });

  it('al eliminar un indicador elimina sus iniciativas y conserva la estrategia', () => {
    const plan = removeItem(withCustom(), 'indicators', 'IP1');
    expect(ids(plan.strategies)).toContain('EP1');
    expect(ids(plan.initiatives)).not.toContain('NP1');
  });

  it('al eliminar un factor lo quita de las estrategias que lo usan', () => {
    const plan = removeItem(withCustom(), 'factors', 'FP1');
    expect(plan.strategies.find((s) => s.id === 'EP1')).toMatchObject({
      factorIds: ['D1', 'O1'],
      quadrants: ['DO'],
      origin: 'D1 × O1',
    });
    expect(ids(plan.indicators)).toContain('IP1');
  });

  it('si la estrategia se queda sin cruce, conserva su cuadrante', () => {
    const start = withCustom();
    start.strategies.at(-1)!.factorIds = ['FP1', 'O1'];
    start.strategies.at(-1)!.quadrants = ['FO'];
    const plan = removeItem(start, 'factors', 'FP1');
    expect(plan.strategies.at(-1)).toMatchObject({ factorIds: ['O1'], quadrants: ['FO'] });
  });
});
