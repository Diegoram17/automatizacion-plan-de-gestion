import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { ExcelService } from '../../core/export/excel.service';
import { STEP_CHECKS } from '../../core/step-checks';
import { StepperService } from '../../core/stepper.service';
import { STEPS } from '../../core/steps';
import { Dialog } from '../dialog/dialog';

type Prompt =
  { kind: 'errors'; errors: string[] } | { kind: 'confirm'; summary: string; pending: string[] };

/** Lista de pasos, contenido del paso actual y botones Anterior y Siguiente. */
@Component({
  selector: 'app-stepper',
  imports: [RouterLink, Dialog],
  templateUrl: './stepper.html',
  styleUrl: './stepper.scss',
})
export class Stepper {
  private readonly router = inject(Router);
  private readonly stepper = inject(StepperService);
  private readonly checks = inject(STEP_CHECKS);
  private readonly excel = inject(ExcelService);

  protected readonly steps = STEPS;
  protected readonly maxReached = this.stepper.maxReached;
  protected readonly prompt = signal<Prompt | null>(null);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Índice del paso de la URL, o -1 si la URL no es un paso (por ejemplo, antes de redirigir). */
  private readonly urlStep = computed(() => {
    const path = this.url().split(/[/?#]/)[1];
    return STEPS.findIndex((step) => step.path === path);
  });
  protected readonly current = computed(() => Math.max(0, this.urlStep()));
  protected readonly isLast = computed(() => this.current() === STEPS.length - 1);

  constructor() {
    // Recuerda el último paso visitado para volver a él al recargar.
    effect(() => {
      const index = this.urlStep();
      if (index >= 0) {
        this.stepper.visit(index);
      }
    });
  }

  protected previous(): void {
    this.goTo(this.current() - 1);
  }

  protected next(): void {
    if (this.isLast()) {
      this.excel.download();
      return;
    }
    const check = this.checks[STEPS[this.current()].path];
    const errors = check.errors();
    this.prompt.set(
      errors.length
        ? { kind: 'errors', errors }
        : { kind: 'confirm', summary: check.summary(), pending: check.pending() },
    );
  }

  protected confirm(): void {
    const next = this.current() + 1;
    this.prompt.set(null);
    this.stepper.reach(next);
    this.goTo(next);
  }

  private goTo(index: number): void {
    this.router.navigate(['/', STEPS[index].path]);
  }
}
