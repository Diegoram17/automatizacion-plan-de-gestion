import { InjectionToken } from '@angular/core';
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
  factory: () => ({
    foda: empty,
    estrategias: empty,
    objetivos: empty,
    indicadores: empty,
    iniciativas: empty,
    'cuadro-de-mando': empty,
  }),
});
