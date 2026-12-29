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
