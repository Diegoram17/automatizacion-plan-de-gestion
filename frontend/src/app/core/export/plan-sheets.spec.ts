import template from '../../../../public/seed/plan-template.json';
import { PlanData } from '../models/plan-data';
import { planSheets, toNumber } from './plan-sheets';

/** Plan con la estrategia E01 (indicadores I01 e I02) y el factor F1 elegidos. */
const examplePlan = (): PlanData => {
  const plan = structuredClone(template) as PlanData;
  plan.strategies.forEach((s) => (s.selected = s.id === 'E01'));
  plan.factors.forEach((f) => (f.selected = f.id === 'F1'));
  plan.indicators.find((i) => i.id === 'I11')!.selected = false;
  return plan;
};

describe('planSheets', () => {
  const sheet = (plan: PlanData, name: string) => planSheets(plan).find((s) => s.name === name)!;
  const values = (plan: PlanData, name: string) =>
    sheet(plan, name).rows.map((row) => row.map((cell) => cell.value));

  it('tiene las 6 pestañas en orden', () => {
    expect(planSheets(examplePlan()).map((s) => s.name)).toEqual([
      'FODA',
      'Estrategias',
      'Objetivos',
      'Indicadores y metas',
      'Iniciativas estratégicas',
      'Cuadro de mando',
    ]);
  });

  it('solo incluye lo elegido', () => {
    const plan = examplePlan();
    plan.indicators.find((i) => i.id === 'I02')!.selected = false;
    expect(values(plan, 'FODA').flat()).toContain('F1');
    expect(values(plan, 'FODA').flat()).not.toContain('F2');
    // Título, subtítulo, espacio y encabezados ocupan las primeras 4 filas.
    expect(values(plan, 'Estrategias').slice(4)).toHaveLength(1);
    expect(values(plan, 'Cuadro de mando').slice(4)).toHaveLength(1);
  });

  it('combina las celdas repetidas del cuadro de mando', () => {
    const { merges } = sheet(examplePlan(), 'Cuadro de mando');
    // Perspectiva, 3 columnas de objetivos y 2 de estrategia.
    expect(merges.map((m) => m.fromCol)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(merges.every((m) => m.fromRow === 4 && m.toRow === 5)).toBe(true);
  });

  it('deja en blanco lo que falta y guarda las metas como números', () => {
    const plan = examplePlan();
    plan.indicators.find((i) => i.id === 'I01')!.baseline = '';
    expect(values(plan, 'Cuadro de mando')[4].slice(8, 12)).toEqual(['', 600, 900, 1200]);
  });

  it('se genera aunque no haya nada elegido', () => {
    const plan = examplePlan();
    plan.strategies.forEach((s) => (s.selected = false));
    plan.factors.forEach((f) => (f.selected = false));
    expect(planSheets(plan)).toHaveLength(6);
  });
});

describe('toNumber', () => {
  it('convierte solo los números sin ambigüedad', () => {
    expect(['70', '4,5', '-2.25'].map(toNumber)).toEqual([70, 4.5, -2.25]);
    expect(['', 'Piloto', '85%', '1,200'].map(toNumber)).toEqual(['', 'Piloto', '85%', '1,200']);
  });
});
