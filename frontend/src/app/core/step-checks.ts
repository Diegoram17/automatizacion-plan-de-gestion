import { inject, InjectionToken } from '@angular/core';
import { fodaCheck } from '../pages/foda/foda-check';
import { indicatorsCheck } from '../pages/indicators/indicators-check';
import { initiativesCheck } from '../pages/initiatives/initiatives-check';
import { objectivesCheck } from '../pages/objectives/objectives-check';
import { strategiesCheck } from '../pages/strategies/strategies-check';
import { PlanService } from './plan.service';
import { StepPath } from './steps';

/** Revisión de un paso antes de avanzar al siguiente. */
export interface StepCheck {
  /** Lo que impide avanzar. */
  errors(): string[];
  /** Campos sin completar que no impiden avanzar. */
  pending(): string[];
  /** Resumen de lo elegido en el paso. */
  summary(): string;
}

const empty: StepCheck = {
  errors: () => [],
  pending: () => [],
  summary: () => '',
};

/** Revisión de cada paso. Cada HU de paso reemplaza la suya (HU-05 a HU-09). */
export const STEP_CHECKS = new InjectionToken<Record<StepPath, StepCheck>>('STEP_CHECKS', {
  factory: () => {
    const plan = inject(PlanService).plan;
    return {
      foda: fodaCheck(plan),
      estrategias: strategiesCheck(plan),
      objetivos: objectivesCheck(plan),
      indicadores: indicatorsCheck(plan),
      iniciativas: initiativesCheck(plan),
      'cuadro-de-mando': empty,
    };
  },
});
