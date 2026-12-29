import { Component, computed, inject } from '@angular/core';
import { EditorService } from '../../core/editor.service';
import { PlanService } from '../../core/plan.service';
import { objectiveRows } from './objectives-check';

/** Paso 3: elegir la redacción de un objetivo de la unidad por cada objetivo de la organización. */
@Component({
  selector: 'app-objectives',
  templateUrl: './objectives.html',
  styleUrl: './objectives.scss',
})
export class ObjectivesPage {
  private readonly planService = inject(PlanService);
  protected readonly editor = inject(EditorService);

  protected readonly generalObjective = computed(() => this.planService.plan().generalObjective);
  protected readonly rows = computed(() => objectiveRows(this.planService.plan()));

  protected choose(id: string): void {
    this.planService.chooseObjective(id);
  }
}
