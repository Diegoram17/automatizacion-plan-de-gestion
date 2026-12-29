import { QUADRANTS } from '../pages/strategies/strategies-check';
import { Factor, FactorType, ListName, PlanData, PlanItem, Strategy } from './models/plan-data';

const isInternal = (factor: Factor) => factor.type === 'F' || factor.type === 'D';

/** Prefijo de los códigos de cada lista; los factores usan su tipo. */
const PREFIXES: Record<Exclude<ListName, 'factors'>, string> = {
  strategies: 'E',
  objectives: 'OB',
  indicators: 'I',
  initiatives: 'N',
};

/**
 * Código para un elemento propio, por ejemplo "EP1".
 * La "P" evita que coincida con códigos que se agreguen después al ejemplo.
 */
export function newId(plan: PlanData, list: ListName, type?: FactorType): string {
  const prefix = `${list === 'factors' ? type : PREFIXES[list]}P`;
  const numbers = (plan[list] as PlanItem[])
    .filter((item) => item.custom && item.id.startsWith(prefix))
    .map((item) => Number(item.id.slice(prefix.length)));
  return `${prefix}${Math.max(0, ...numbers) + 1}`;
}

/** Indica si los factores incluyen al menos uno interno y uno externo. */
export function isCross(factorIds: string[], factors: Factor[]): boolean {
  const used = factors.filter((f) => factorIds.includes(f.id));
  return used.some(isInternal) && used.some((f) => !isInternal(f));
}

/** Datos de una estrategia que dependen de los factores que cruza. */
export function crossOf(
  factorIds: string[],
  factors: Factor[],
): Pick<Strategy, 'factorIds' | 'quadrants' | 'origin'> {
  const used = factors.filter((f) => factorIds.includes(f.id));
  const types = new Set(used.map((f) => f.type));
  const codes = (list: Factor[]) => list.map((f) => f.id).join(', ');
  return {
    factorIds: used.map((f) => f.id),
    quadrants: QUADRANTS.filter((q) => [...q].every((type) => types.has(type as FactorType))),
    origin: [codes(used.filter(isInternal)), codes(used.filter((f) => !isInternal(f)))]
      .filter(Boolean)
      .join(' × '),
  };
}

/** Elimina un elemento propio y todo lo que depende de él. */
export function removeItem(plan: PlanData, list: ListName, id: string): PlanData {
  const items = plan[list] as PlanItem[];
  if (!items.some((item) => item.id === id && item.custom)) {
    return plan;
  }
  const next: PlanData = { ...plan, [list]: items.filter((item) => item.id !== id) };

  if (list === 'factors') {
    // Las estrategias se conservan, sin el factor eliminado.
    next.strategies = next.strategies.map((s) => {
      if (!s.factorIds.includes(id)) {
        return s;
      }
      const cross = crossOf(s.factorIds, next.factors);
      // Si ya no hay cruce, conserva el cuadrante para poder mostrarla.
      return { ...s, ...cross, quadrants: cross.quadrants.length ? cross.quadrants : s.quadrants };
    });
  }
  const strategyIds = new Set(next.strategies.map((s) => s.id));
  next.indicators = next.indicators.filter((i) => strategyIds.has(i.strategyId));
  const indicatorIds = new Set(next.indicators.map((i) => i.id));
  next.initiatives = next.initiatives.filter((n) => indicatorIds.has(n.indicatorId));
  return next;
}
