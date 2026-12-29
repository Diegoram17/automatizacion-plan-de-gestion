import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { CATALOG } from '../../core/catalog';
import { EditorService } from '../../core/editor.service';
import { Factor, FactorType, Quadrant, Strategy } from '../../core/models/plan-data';
import { PlanService } from '../../core/plan.service';
import { FACTOR_NAMES, selectedFactors } from '../foda/foda-check';
import { isEligible, QUADRANT_NAMES, quadrantOf, QUADRANTS } from './strategies-check';

/** Paso 2: elegir las estrategias que resultan del cruce de factores. */
@Component({
  selector: 'app-strategies',
  imports: [NgTemplateOutlet],
  templateUrl: './strategies.html',
  styleUrl: './strategies.scss',
})
export class StrategiesPage {
  private readonly planService = inject(PlanService);
  protected readonly editor = inject(EditorService);
  private readonly plan = this.planService.plan;

  protected readonly internalTypes: FactorType[] = ['F', 'D'];
  protected readonly externalTypes: FactorType[] = ['O', 'A'];
  protected readonly quadrantNames = QUADRANT_NAMES;

  /** Estrategias elegibles por cuadrante; solo los cuadrantes que tienen alguna. */
  protected readonly groups = computed(() => {
    const { strategies, factors } = this.plan();
    const eligible = strategies.filter((s) => isEligible(s, factors));
    return QUADRANTS.map((quadrant) => ({
      quadrant,
      strategies: eligible.filter((s) => quadrantOf(s, factors) === quadrant),
    })).filter((group) => group.strategies.length);
  });

  protected readonly others = computed(() => {
    const { strategies, factors } = this.plan();
    return strategies.filter((s) => !isEligible(s, factors));
  });

  protected factorName(type: FactorType): string {
    return FACTOR_NAMES[type];
  }

  /** Factores elegidos en el paso 1, para los encabezados de la matriz. */
  protected chosenFactors(type: FactorType): Factor[] {
    return selectedFactors(this.plan(), type);
  }

  /** Estrategias elegidas que van en un cuadrante de la matriz. */
  protected chosenStrategies(quadrant: Quadrant): Strategy[] {
    const { strategies, factors } = this.plan();
    return strategies.filter((s) => s.selected && quadrantOf(s, factors) === quadrant);
  }

  protected quadrant(internal: FactorType, external: FactorType): Quadrant {
    return (internal + external) as Quadrant;
  }

  protected factorsOf(strategy: Strategy): Factor[] {
    return this.plan().factors.filter((f) => strategy.factorIds.includes(f.id));
  }

  protected objectiveOf(strategy: Strategy): string {
    return CATALOG.objectives.find((o) => o.code === strategy.objectiveCode)?.description ?? '';
  }

  protected toggle(id: string): void {
    this.planService.toggle('strategies', id);
  }
}
