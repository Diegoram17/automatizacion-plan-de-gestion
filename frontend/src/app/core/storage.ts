import { PlanData } from './models/plan-data';
import { STEPS } from './steps';

/** Única clave de `localStorage` donde se guarda el trabajo. */
export const STORAGE_KEY = 'plan-de-gestion';

/** Lo que se guarda en el navegador: el plan y el avance por los pasos. */
export interface SavedState {
  plan: PlanData;
  maxReached: number;
  lastStep: number;
}

/** Lee lo guardado. Si no hay nada o no se puede leer, devuelve null. */
export function readSaved(): SavedState | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isValid(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function writeSaved(state: SavedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Sin espacio o almacenamiento bloqueado: se sigue trabajando en memoria.
  }
}

/** Revisa la forma general; no valida cada elemento del plan. */
function isValid(value: unknown): value is SavedState {
  const saved = value as Partial<SavedState> | null;
  const plan = saved?.plan;
  if (!plan || typeof plan.generalObjective !== 'string') {
    return false;
  }
  const lists = [plan.factors, plan.strategies, plan.objectives, plan.indicators, plan.initiatives];
  return (
    lists.every(Array.isArray) &&
    isStep(saved.maxReached) &&
    isStep(saved.lastStep) &&
    saved.lastStep <= saved.maxReached
  );
}

function isStep(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < STEPS.length;
}
