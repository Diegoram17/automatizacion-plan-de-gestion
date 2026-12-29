import { Initiative, PlanData } from '../../core/models/plan-data';
import { indicatorRows } from '../../core/plan-rows';
import type { StepCheck } from '../../core/step-checks';

/** Campos sin completar de una iniciativa. */
function missingFields(initiative: Initiative): string[] {
  return [
    ...(initiative.responsible ? [] : ['responsable']),
    ...(initiative.years.some(Boolean) ? [] : ['años de ejecución']),
  ];
}

/** Revisión del paso 5: una iniciativa por indicador; los campos vacíos solo se avisan. */
export function initiativesCheck(plan: () => PlanData): StepCheck {
  const selected = () =>
    indicatorRows(plan()).flatMap((row) => row.initiatives.filter((n) => n.selected));
  return {
    errors: () =>
      indicatorRows(plan())
        .filter((row) => !row.initiatives.some((n) => n.selected))
        .map((row) => `${row.indicator.id}: deja al menos una iniciativa.`),
    pending: () =>
      selected()
        .map((initiative) => ({ id: initiative.id, missing: missingFields(initiative) }))
        .filter(({ missing }) => missing.length)
        .map(({ id, missing }) => `${id}: falta ${missing.join(' y ')}`),
    summary: () => {
      const count = selected().length;
      return `Elegiste ${count} ${count === 1 ? 'iniciativa' : 'iniciativas'}.`;
    },
  };
}
