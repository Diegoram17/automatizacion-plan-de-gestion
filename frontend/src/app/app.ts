import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { PlanService } from './core/plan.service';
import { STEPS } from './core/steps';
import { Dialog } from './shared/dialog/dialog';
import { Stepper } from './shared/stepper/stepper';

@Component({
  imports: [RouterOutlet, Stepper, Dialog],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly planService = inject(PlanService);
  private readonly router = inject(Router);

  protected readonly title = signal('Plan de gestión');
  protected readonly confirmingReset = signal(false);

  protected reset(): void {
    this.confirmingReset.set(false);
    this.planService.reset();
    this.router.navigate(['/', STEPS[0].path]);
  }
}
