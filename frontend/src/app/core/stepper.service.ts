import { Injectable, signal } from '@angular/core';
import { readSaved } from './storage';

/** Avance del taller. Arranca con lo guardado en el navegador, si existe. */
@Injectable({ providedIn: 'root' })
export class StepperService {
  private readonly saved = readSaved();

  /** Índice del paso más avanzado al que se llegó; solo hasta ahí se puede navegar. */
  readonly maxReached = signal(this.saved?.maxReached ?? 0);
  /** Índice del último paso visitado; la página de inicio ofrece continuar en él. */
  readonly lastStep = signal(this.saved?.lastStep ?? 0);

  reach(index: number): void {
    this.maxReached.update((max) => Math.max(max, index));
  }

  visit(index: number): void {
    this.lastStep.set(index);
  }

  reset(): void {
    this.maxReached.set(0);
    this.lastStep.set(0);
  }
}
