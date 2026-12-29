import template from '../../../../public/seed/plan-template.json';
import { PlanData } from '../../core/models/plan-data';
import { initiativesCheck } from './initiatives-check';

/** Plan con E05 (I06: N09 y N10) y E09 (I07: N11) elegidas, sin las iniciativas indicadas. */
const planWithout = (...discarded: string[]): PlanData => {
  const plan = structuredClone(template) as PlanData;
  plan.strategies.forEach((s) => (s.selected = ['E05', 'E09'].includes(s.id)));
  plan.initiatives.forEach((n) => (n.selected = !discarded.includes(n.id)));
  return plan;
};

describe('initiativesCheck', () => {
  it('pide al menos una iniciativa por indicador elegido', () => {
    expect(initiativesCheck(() => planWithout('N09', 'N11')).errors()).toEqual([
      'I07: deja al menos una iniciativa.',
    ]);
    expect(initiativesCheck(() => planWithout('N09')).errors()).toEqual([]);
  });

  it('no revisa los indicadores descartados', () => {
    const plan = planWithout('N11');
    plan.indicators.find((i) => i.id === 'I07')!.selected = false;
    expect(initiativesCheck(() => plan).errors()).toEqual([]);
  });

  it('lista el responsable y los años sin completar', () => {
    const plan = planWithout('N10');
    const find = (id: string) => plan.initiatives.find((n) => n.id === id)!;
    Object.assign(find('N09'), { responsible: '', years: [false, false, false] });
    Object.assign(find('N10'), { responsible: '' });
    Object.assign(find('N11'), { years: [false, false, false] });

    expect(initiativesCheck(() => plan).pending()).toEqual([
      'N09: falta responsable y años de ejecución',
      'N11: falta años de ejecución',
    ]);
  });

  it('resume las iniciativas elegidas', () => {
    expect(initiativesCheck(() => planWithout('N09', 'N10')).summary()).toBe(
      'Elegiste 1 iniciativa.',
    );
    expect(initiativesCheck(() => planWithout()).summary()).toBe('Elegiste 3 iniciativas.');
  });
});
