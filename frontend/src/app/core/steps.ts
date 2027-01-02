/** Pasos del taller, en orden. La ruta de cada paso es su `path`. */
export const STEPS = [
  {
    path: 'foda',
    title: 'Análisis FODA',
    description: 'Elige las fortalezas, debilidades, oportunidades y amenazas de tu unidad.',
  },
  {
    path: 'estrategias',
    title: 'Cruce y estrategias',
    description: 'Cruza esos factores y quédate con las estrategias que vas a seguir.',
  },
  {
    path: 'objetivos',
    title: 'Objetivos',
    description: 'Redacta el objetivo de tu unidad para cada objetivo de la organización.',
  },
  {
    path: 'indicadores',
    title: 'Indicadores y metas',
    description: 'Define cómo medirás cada estrategia, con línea base y metas por año.',
  },
  {
    path: 'iniciativas',
    title: 'Iniciativas',
    description: 'Decide qué harás para llegar a las metas, quién responde y en qué años.',
  },
  {
    path: 'cuadro-de-mando',
    title: 'Cuadro de mando',
    description: 'Revisa el plan completo y descárgalo en Excel.',
  },
] as const;

export type StepPath = (typeof STEPS)[number]['path'];
