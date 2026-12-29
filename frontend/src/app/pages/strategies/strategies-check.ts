import { Factor, PlanData, Quadrant, Strategy } from '../../core/models/plan-data';
import type { StepCheck } from '../../core/step-checks';

export const QUADRANTS: Quadrant[] = ['FO', 'DO', 'FA', 'DA'];

export const QUADRANT_NAMES: Record<Quadrant, string> = {
  FO: 'Desarrollo',
  DO: 'Crecimiento',
  FA: 'Mantenimiento',
  DA: 'Defensiva',
};

/** Cuadrantes que forman los factores elegidos de una estrategia. */
function activeQuadrants(strategy: Strategy, factors: Factor[]): Quadrant[] {
  const types = new Set(
    factors.filter((f) => f.selected && strategy.factorIds.includes(f.id)).map((f) => f.type),
  );
  return QUADRANTS.filter((q) => [...q].every((type) => types.has(type as Factor['type'])));
}

/** Es elegible si cruza al menos un factor interno y uno externo elegidos en el paso 1. */
export function isEligible(strategy: Strategy, factors: Factor[]): boolean {
  return activeQuadrants(strategy, factors).length > 0;
}

/**
 * Cuadrante donde se muestra la estrategia: uno solo, para no repetirla.
 * Prefiere el que forman los factores elegidos; si no hay, usa el primero que declara.
 */
export function quadrantOf(strategy: Strategy, factors: Factor[]): Quadrant {
  const active = activeQuadrants(strategy, factors);
  return strategy.quadrants.find((q) => active.includes(q)) ?? active[0] ?? strategy.quadrants[0];
}

/** Revisión del paso 2: al menos una estrategia elegida. */
export function strategiesCheck(plan: () => PlanData): StepCheck {
  const selected = () => plan().strategies.filter((s) => s.selected);
  return {
    errors: () => (selected().length ? [] : ['Elige al menos una estrategia.']),
    pending: () => [],
    summary: () => {
      const count = selected().length;
      return `Elegiste ${count} ${count === 1 ? 'estrategia' : 'estrategias'}.`;
    },
  };
}
