import { Component, computed, inject, signal } from '@angular/core';
import { CATALOG, PERIOD_YEARS } from '../../core/catalog';
import { EditorService } from '../../core/editor.service';
import { Initiative } from '../../core/models/plan-data';
import { indicatorRows } from '../../core/plan-rows';
import { PlanService } from '../../core/plan.service';
import { countSelected } from '../indicators/indicators-check';

/** Paso 5: elegir iniciativas por indicador, con responsable y años de ejecución. */
@Component({
  selector: 'app-initiatives',
  templateUrl: './initiatives.html',
})
export class InitiativesPage {
  private readonly planService = inject(PlanService);
  protected readonly editor = inject(EditorService);

  protected readonly years = PERIOD_YEARS;
  protected readonly units = CATALOG.units;
  protected readonly count = countSelected;

  protected readonly rows = computed(() => indicatorRows(this.planService.plan()));
  protected readonly hideDiscarded = signal(false);

  protected visible(initiatives: Initiative[]): Initiative[] {
    return this.hideDiscarded() ? initiatives.filter((n) => n.selected) : initiatives;
  }

  protected toggle(id: string): void {
    this.planService.toggle('initiatives', id);
  }

  protected setResponsible(id: string, event: Event): void {
    const responsible = (event.target as HTMLSelectElement).value;
    this.planService.update('initiatives', id, { responsible });
  }

  protected toggleYear(initiative: Initiative, index: number): void {
    const years = initiative.years.map((active, i) => (i === index ? !active : active));
    this.planService.update('initiatives', initiative.id, { years });
  }
}
