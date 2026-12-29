import { Component, computed, inject, signal } from '@angular/core';
import { CATALOG, PERIOD_YEARS } from '../../core/catalog';
import { EditorService } from '../../core/editor.service';
import { Indicator } from '../../core/models/plan-data';
import { strategyRows } from '../../core/plan-rows';
import { PlanService } from '../../core/plan.service';
import { countSelected } from './indicators-check';

/** Paso 4: elegir indicadores por estrategia y completar línea base, metas y responsable. */
@Component({
  selector: 'app-indicators',
  templateUrl: './indicators.html',
})
export class IndicatorsPage {
  private readonly planService = inject(PlanService);
  protected readonly editor = inject(EditorService);

  protected readonly years = PERIOD_YEARS;
  protected readonly types = CATALOG.indicatorTypes;
  protected readonly units = CATALOG.units;
  protected readonly count = countSelected;

  protected readonly rows = computed(() => strategyRows(this.planService.plan()));
  protected readonly hideDiscarded = signal(false);

  protected visible(indicators: Indicator[]): Indicator[] {
    return this.hideDiscarded() ? indicators.filter((i) => i.selected) : indicators;
  }

  protected toggle(id: string): void {
    this.planService.toggle('indicators', id);
  }

  protected set(id: string, field: 'type' | 'baseline' | 'responsible', event: Event): void {
    this.planService.update('indicators', id, { [field]: this.valueOf(event) });
  }

  protected setTarget(indicator: Indicator, index: number, event: Event): void {
    const targets = [...indicator.targets];
    targets[index] = this.valueOf(event);
    this.planService.update('indicators', indicator.id, { targets });
  }

  private valueOf(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value.trim();
  }
}
