import { Injectable, signal } from '@angular/core';

/** Avance del taller: hasta qué paso llegó la persona. */
@Injectable({ providedIn: 'root' })
export class StepperService {
  /** Índice del paso más avanzado al que se llegó; solo hasta ahí se puede navegar. */
  readonly maxReached = signal(0);

  reach(index: number): void {
    this.maxReached.update((max) => Math.max(max, index));
  }
}
