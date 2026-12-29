import { effect, inject, Injectable, signal } from '@angular/core';
import template from '../../../public/seed/plan-template.json';
import { Factor, ListName, PlanData, PlanItem } from './models/plan-data';
import { newId, removeItem } from './plan-edits';
import { StepperService } from './stepper.service';
import { readSaved, writeSaved } from './storage';

/** Copia nueva del plan de ejemplo, para no modificar el original. */
const examplePlan = () => structuredClone(template) as PlanData;

/** Agrega al final los elementos del ejemplo que faltan en la lista guardada. */
function addMissing<T extends { id: string }>(saved: T[], example: T[]): T[] {
  const ids = new Set(saved.map((item) => item.id));
  return [...saved, ...example.filter((item) => !ids.has(item.id))];
}

/** Plan guardado con lo que se haya sumado al ejemplo después; no cambia lo ya elegido. */
function withNewItems(saved: PlanData): PlanData {
  const example = examplePlan();
  return {
    ...saved,
    factors: addMissing(saved.factors, example.factors),
    strategies: addMissing(saved.strategies, example.strategies),
    objectives: addMissing(saved.objectives, example.objectives),
    indicators: addMissing(saved.indicators, example.indicators),
    initiatives: addMissing(saved.initiatives, example.initiatives),
  };
}

/** Plan inicial: el guardado, si existe, o el de ejemplo. */
function initialPlan(): PlanData {
  const saved = readSaved();
  return saved ? withNewItems(saved.plan) : examplePlan();
}

/** Plan en edición. Cada cambio, junto con el avance, se guarda en el navegador. */
@Injectable({ providedIn: 'root' })
export class PlanService {
  private readonly stepper = inject(StepperService);

  readonly plan = signal<PlanData>(initialPlan());

  constructor() {
    effect(() =>
      writeSaved({
        plan: this.plan(),
        maxReached: this.stepper.maxReached(),
        lastStep: this.stepper.lastStep(),
      }),
    );
  }

  /** Marca o desmarca un elemento de la lista como elegido. */
  toggle(list: Exclude<ListName, 'objectives'>, id: string): void {
    this.change(list, id, (item) => ({ selected: !item.selected }));
  }

  /** Cambia algunos campos de un elemento. */
  update<K extends ListName>(list: K, id: string, changes: Partial<PlanData[K][number]>): void {
    this.change(list, id, () => changes);
  }

  /** Agrega un elemento propio con un código nuevo. Una redacción de objetivo queda elegida. */
  add(list: ListName, item: Record<string, unknown>): void {
    const id = newId(this.plan(), list, (item as Partial<Factor>).type);
    this.plan.update((plan) => ({
      ...plan,
      [list]: [...plan[list], { ...item, id, custom: true }],
    }));
    if (list === 'objectives') {
      this.chooseObjective(id);
    }
  }

  /** Elimina un elemento propio y lo que depende de él. */
  remove(list: ListName, id: string): void {
    this.plan.update((plan) => removeItem(plan, list, id));
  }

  /** Elige una redacción y quita la que hubiera para el mismo objetivo de la organización. */
  chooseObjective(id: string): void {
    this.plan.update((plan) => {
      const code = plan.objectives.find((o) => o.id === id)?.objectiveCode;
      return {
        ...plan,
        objectives: plan.objectives.map((o) =>
          o.objectiveCode === code ? { ...o, selected: o.id === id } : o,
        ),
      };
    });
  }

  /** Vuelve al plan de ejemplo y al paso 1. */
  reset(): void {
    this.plan.set(examplePlan());
    this.stepper.reset();
  }

  private change(list: ListName, id: string, changes: (item: PlanItem) => object): void {
    this.plan.update((plan) => ({
      ...plan,
      [list]: (plan[list] as PlanItem[]).map((item) =>
        item.id === id ? { ...item, ...changes(item) } : item,
      ),
    }));
  }
}
