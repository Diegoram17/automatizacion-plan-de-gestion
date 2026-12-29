import { Component, computed, inject } from '@angular/core';
import { EditorService } from '../../core/editor.service';
import { Factor, FactorType } from '../../core/models/plan-data';
import { PlanService } from '../../core/plan.service';
import { FACTOR_NAMES, FACTOR_TYPES } from './foda-check';

/** Paso 1: elegir fortalezas, debilidades, oportunidades y amenazas. */
@Component({
  selector: 'app-foda',
  templateUrl: './foda.html',
  styleUrl: './foda.scss',
})
export class FodaPage {
  private readonly planService = inject(PlanService);
  protected readonly editor = inject(EditorService);

  protected readonly types = FACTOR_TYPES;
  protected readonly names = FACTOR_NAMES;

  /** Factores agrupados por tipo. */
  protected readonly factors = computed(() => {
    const groups = { F: [], D: [], O: [], A: [] } as Record<FactorType, Factor[]>;
    for (const factor of this.planService.plan().factors) {
      groups[factor.type].push(factor);
    }
    return groups;
  });

  protected selected(type: FactorType): Factor[] {
    return this.factors()[type].filter((factor) => factor.selected);
  }

  protected toggle(id: string): void {
    this.planService.toggle('factors', id);
  }
}
