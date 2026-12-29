/** F: fortaleza, D: debilidad, O: oportunidad, A: amenaza. */
export type FactorType = 'F' | 'D' | 'O' | 'A';

/** Cuadrante del cruce FODA del que resulta una estrategia. */
export type Quadrant = 'FO' | 'FA' | 'DO' | 'DA';

/** Campos comunes a todos los elementos del plan. */
export interface PlanItem {
  id: string;
  selected: boolean;
  /** Marca los elementos creados por el usuario: solo estos se pueden eliminar. */
  custom?: boolean;
}

export interface Factor extends PlanItem {
  type: FactorType;
  description: string;
}

export interface Strategy extends PlanItem {
  /** Código del objetivo de la organización al que contribuye. */
  objectiveCode: string;
  description: string;
  /** Texto de referencia del cruce que dio origen a la estrategia. */
  origin: string;
  quadrants: Quadrant[];
  /** Factores cruzados: al menos uno interno (F o D) y uno externo (O o A). */
  factorIds: string[];
}

/** Redacción de un objetivo de la unidad. Solo una por objetivo de la organización queda seleccionada. */
export interface Objective extends PlanItem {
  objectiveCode: string;
  description: string;
}

export interface Indicator extends PlanItem {
  strategyId: string;
  name: string;
  formula: string;
  unit: string;
  /** Uno de los tipos de indicador del catálogo; vacío mientras no se elige. */
  type: string;
  baseline: string;
  /** Una meta por cada año del periodo del plan. */
  targets: string[];
  /** Nombre de una unidad responsable del catálogo; vacío mientras no se elige. */
  responsible: string;
}

export interface Initiative extends PlanItem {
  indicatorId: string;
  name: string;
  responsible: string;
  /** Un valor por cada año del periodo: indica si la iniciativa se ejecuta ese año. */
  years: boolean[];
}

/** Listas de elementos del plan. */
export type ListName = 'factors' | 'strategies' | 'objectives' | 'indicators' | 'initiatives';

/** Contenido de un plan de gestión. No incluye el estado de la interfaz. */
export interface PlanData {
  generalObjective: string;
  factors: Factor[];
  strategies: Strategy[];
  objectives: Objective[];
  indicators: Indicator[];
  initiatives: Initiative[];
}
