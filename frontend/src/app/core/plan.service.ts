import { effect, inject, Injectable, signal } from '@angular/core';
import template from '../../../public/seed/plan-template.json';
import { PlanData } from './models/plan-data';
import { StepperService } from './stepper.service';
import { readSaved, writeSaved } from './storage';

/** Copia nueva del plan de ejemplo, para no modificar el original. */
const examplePlan = () => structuredClone(template) as PlanData;

/** Plan en edición. Cada cambio, junto con el avance, se guarda en el navegador. */
@Injectable({ providedIn: 'root' })
export class PlanService {
  private readonly stepper = inject(StepperService);

  readonly plan = signal<PlanData>(readSaved()?.plan ?? examplePlan());

  constructor() {
    effect(() =>
      writeSaved({
        plan: this.plan(),
        maxReached: this.stepper.maxReached(),
        lastStep: this.stepper.lastStep(),
      }),
    );
  }

  /** Marca o desmarca un factor como elegido. */
  toggleFactor(id: string): void {
    this.plan.update((plan) => ({
      ...plan,
      factors: plan.factors.map((f) => (f.id === id ? { ...f, selected: !f.selected } : f)),
    }));
  }

  /** Vuelve al plan de ejemplo y al paso 1. */
  reset(): void {
    this.plan.set(examplePlan());
    this.stepper.reset();
  }
}
