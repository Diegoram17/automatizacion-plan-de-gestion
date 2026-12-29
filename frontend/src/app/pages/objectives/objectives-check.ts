import { CATALOG } from '../../core/catalog';
import { StrategicObjective } from '../../core/models/catalog';
import { Objective, PlanData, Strategy } from '../../core/models/plan-data';
import type { StepCheck } from '../../core/step-checks';

/** Objetivo de la organización con las estrategias elegidas que contribuyen a él. */
export interface ObjectiveRow {
  target: StrategicObjective;
  strategies: Strategy[];
  /** Redacciones posibles del objetivo de la unidad. */
  options: Objective[];
}

/** Una fila por cada objetivo de la organización con alguna estrategia elegida. */
export function objectiveRows(plan: PlanData): ObjectiveRow[] {
  return CATALOG.objectives
    .map((target) => ({
      target,
      strategies: plan.strategies.filter((s) => s.selected && s.objectiveCode === target.code),
      options: plan.objectives.filter((o) => o.objectiveCode === target.code),
    }))
    .filter((row) => row.strategies.length);
}

/** Revisión del paso 3: una redacción elegida en cada fila. */
export function objectivesCheck(plan: () => PlanData): StepCheck {
  return {
    errors: () =>
      objectiveRows(plan())
        .filter((row) => !row.options.some((o) => o.selected))
        .map((row) => `Elige un objetivo de la unidad para ${row.target.code}.`),
    pending: () => [],
    summary: () => {
      // Solo cuenta las filas visibles: puede haber redacciones elegidas de estrategias ya quitadas.
      const count = objectiveRows(plan()).filter((row) =>
        row.options.some((o) => o.selected),
      ).length;
      return `Elegiste ${count} ${count === 1 ? 'objetivo' : 'objetivos'} de la unidad.`;
    },
  };
}
