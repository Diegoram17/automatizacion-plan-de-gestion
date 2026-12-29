import { PERIOD_YEARS } from '../../core/catalog';
import { Indicator, PlanData } from '../../core/models/plan-data';
import { strategyRows } from '../../core/plan-rows';
import type { StepCheck } from '../../core/step-checks';

export const countSelected = (items: { selected: boolean }[]) =>
  items.filter((item) => item.selected).length;

/** Campos sin completar de un indicador. */
function missingFields(indicator: Indicator): string[] {
  return [
    ...(indicator.type ? [] : ['tipo']),
    ...(indicator.baseline ? [] : ['línea base']),
    ...PERIOD_YEARS.filter((_, i) => !indicator.targets[i]).map((year) => `meta ${year}`),
    ...(indicator.responsible ? [] : ['responsable']),
  ];
}

/** Revisión del paso 4: 1 o 2 indicadores por estrategia; los campos vacíos solo se avisan. */
export function indicatorsCheck(plan: () => PlanData): StepCheck {
  const selected = () =>
    strategyRows(plan()).flatMap((row) => row.indicators.filter((i) => i.selected));
  return {
    errors: () =>
      strategyRows(plan())
        .map((row) => ({ id: row.strategy.id, count: countSelected(row.indicators) }))
        .filter(({ count }) => count < 1 || count > 2)
        .map(({ id, count }) => `${id}: deja 1 o 2 indicadores (ahora hay ${count}).`),
    pending: () =>
      selected()
        .map((indicator) => ({ id: indicator.id, missing: missingFields(indicator) }))
        .filter(({ missing }) => missing.length)
        .map(({ id, missing }) => `${id}: falta ${missing.join(', ')}`),
    summary: () => {
      const count = selected().length;
      return `Elegiste ${count} ${count === 1 ? 'indicador' : 'indicadores'}.`;
    },
  };
}
