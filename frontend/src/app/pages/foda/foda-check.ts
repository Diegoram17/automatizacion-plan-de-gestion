import { Factor, FactorType, PlanData } from '../../core/models/plan-data';
import type { StepCheck } from '../../core/step-checks';

export const FACTOR_TYPES: FactorType[] = ['F', 'D', 'O', 'A'];

export const FACTOR_NAMES: Record<FactorType, string> = {
  F: 'Fortalezas',
  D: 'Debilidades',
  O: 'Oportunidades',
  A: 'Amenazas',
};

/** Singular y plural para el resumen. */
const COUNT_WORDS: Record<FactorType, [string, string]> = {
  F: ['fortaleza', 'fortalezas'],
  D: ['debilidad', 'debilidades'],
  O: ['oportunidad', 'oportunidades'],
  A: ['amenaza', 'amenazas'],
};

export function selectedFactors(plan: PlanData, type: FactorType): Factor[] {
  return plan.factors.filter((factor) => factor.type === type && factor.selected);
}

/** Revisión del paso 1: al menos un factor elegido de cada tipo. */
export function fodaCheck(plan: () => PlanData): StepCheck {
  return {
    errors: () =>
      FACTOR_TYPES.filter((type) => !selectedFactors(plan(), type).length).map(
        (type) => `Elige al menos una opción en ${FACTOR_NAMES[type]}.`,
      ),
    pending: () => [],
    summary: () => {
      const parts = FACTOR_TYPES.map((type) => {
        const count = selectedFactors(plan(), type).length;
        return `${count} ${COUNT_WORDS[type][count === 1 ? 0 : 1]}`;
      });
      return `Elegiste ${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}.`;
    },
  };
}
