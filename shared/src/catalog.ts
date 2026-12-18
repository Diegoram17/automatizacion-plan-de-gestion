/** Perspectiva del cuadro de mando integral a la que pertenece un objetivo de la organización. */
export type Perspective =
  | 'Resultados'
  | 'Grupos de interés'
  | 'Procesos internos'
  | 'Financiera y recursos';

/** Objetivo estratégico de la organización, por ejemplo "OER01". */
export interface StrategicObjective {
  code: string;
  description: string;
  perspective: Perspective;
}

/** Área o cargo que puede ser responsable de un indicador o de una iniciativa. */
export interface ResponsibleUnit {
  id: number;
  name: string;
}

/** Datos de referencia comunes a todos los planes. */
export interface Catalog {
  objectives: StrategicObjective[];
  units: ResponsibleUnit[];
  indicatorTypes: string[];
}
