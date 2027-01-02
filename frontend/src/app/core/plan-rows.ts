import { CATALOG } from './catalog';
import { StrategicObjective } from './models/catalog';
import { Indicator, Initiative, Objective, PlanData, Strategy } from './models/plan-data';

/** Estrategia elegida con sus objetivos y todos sus indicadores. */
export interface StrategyRow {
  target: StrategicObjective;
  /** Redacción elegida en el paso 3. */
  objective?: Objective;
  strategy: Strategy;
  indicators: Indicator[];
}

/** Indicador elegido con todas sus iniciativas. */
export interface IndicatorRow {
  strategy: Strategy;
  indicator: Indicator;
  initiatives: Initiative[];
}

/** Estrategias elegidas, en el orden de los objetivos de la organización. */
export function strategyRows(plan: PlanData): StrategyRow[] {
  return CATALOG.objectives.flatMap((target) =>
    plan.strategies
      .filter((s) => s.selected && s.objectiveCode === target.code)
      .map((strategy) => ({
        target,
        objective: plan.objectives.find((o) => o.selected && o.objectiveCode === target.code),
        strategy,
        indicators: plan.indicators.filter((i) => i.strategyId === strategy.id),
      })),
  );
}

/** Indicadores elegidos de las estrategias elegidas. */
export function indicatorRows(plan: PlanData): IndicatorRow[] {
  return strategyRows(plan).flatMap(({ strategy, indicators }) =>
    indicators
      .filter((i) => i.selected)
      .map((indicator) => ({
        strategy,
        indicator,
        initiatives: plan.initiatives.filter((n) => n.indicatorId === indicator.id),
      })),
  );
}

/** Fila del cuadro de mando: una por indicador elegido. */
export interface ScorecardRow {
  target: StrategicObjective;
  objective?: Objective;
  strategy: Strategy;
  /** Falta si la estrategia todavía no tiene indicadores elegidos. */
  indicator?: Indicator;
}

/** Fila del resumen de iniciativas: una por iniciativa elegida. */
export interface InitiativeRow {
  strategy: Strategy;
  indicator: Indicator;
  /** Falta si el indicador todavía no tiene iniciativas elegidas. */
  initiative?: Initiative;
}

/** Los elementos elegidos, o un hueco si no hay ninguno, para que la fila no desaparezca. */
function selectedOrGap<T extends { selected: boolean }>(items: T[]): (T | undefined)[] {
  const selected = items.filter((item) => item.selected);
  return selected.length ? selected : [undefined];
}

/** Filas del cuadro de mando, solo con lo elegido. */
export function scorecardRows(plan: PlanData): ScorecardRow[] {
  return strategyRows(plan).flatMap(({ indicators, ...row }) =>
    selectedOrGap(indicators).map((indicator) => ({ ...row, indicator })),
  );
}

/** Filas del resumen de iniciativas, solo con lo elegido. */
export function initiativeRows(plan: PlanData): InitiativeRow[] {
  return indicatorRows(plan).flatMap(({ initiatives, ...row }) =>
    selectedOrGap(initiatives).map((initiative) => ({ ...row, initiative })),
  );
}
