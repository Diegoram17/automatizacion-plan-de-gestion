import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { PlanService } from './core/plan.service';
import { STEPS } from './core/steps';
import { EditorService } from './core/editor.service';
import { Dialog } from './shared/dialog/dialog';
import { ItemForm } from './shared/item-form/item-form';
import { Stepper } from './shared/stepper/stepper';

@Component({
  imports: [RouterOutlet, Stepper, Dialog, ItemForm],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly planService = inject(PlanService);
  private readonly router = inject(Router);

  protected readonly editing = inject(EditorService).request;
  protected readonly title = signal('Plan de gestión');
  protected readonly confirmingReset = signal(false);

  protected reset(): void {
    this.confirmingReset.set(false);
    this.planService.reset();
    this.router.navigate(['/', STEPS[0].path]);
  }
}
