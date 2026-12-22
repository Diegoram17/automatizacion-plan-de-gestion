/** Pasos del taller, en orden. La ruta de cada paso es su `path`. */
export const STEPS = [
  { path: 'foda', title: 'Análisis FODA' },
  { path: 'estrategias', title: 'Cruce y estrategias' },
  { path: 'objetivos', title: 'Objetivos' },
  { path: 'indicadores', title: 'Indicadores y metas' },
  { path: 'iniciativas', title: 'Iniciativas' },
  { path: 'cuadro-de-mando', title: 'Cuadro de mando' },
] as const;

export type StepPath = (typeof STEPS)[number]['path'];
