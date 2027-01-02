import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { EditorService } from '../../core/editor.service';
import { PlanService } from '../../core/plan.service';
import { STEPS } from '../../core/steps';
import { Dialog } from '../../shared/dialog/dialog';
import { ItemForm } from '../../shared/item-form/item-form';
import { Stepper } from '../../shared/stepper/stepper';

/** Marco del taller: cabecera, stepper y el paso de la ruta actual. */
@Component({
  selector: 'app-workshop',
  imports: [RouterLink, RouterOutlet, Stepper, Dialog, ItemForm],
  templateUrl: './workshop.html',
  styleUrl: './workshop.scss',
})
export class WorkshopPage {
  private readonly planService = inject(PlanService);
  private readonly router = inject(Router);

  protected readonly editing = inject(EditorService).request;
  protected readonly confirmingReset = signal(false);

  protected reset(): void {
    this.confirmingReset.set(false);
    this.planService.reset();
    this.router.navigate(['/', STEPS[0].path]);
  }
}
