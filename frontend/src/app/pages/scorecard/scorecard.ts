import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PERIOD_YEARS } from '../../core/catalog';
import { initiativeRows, scorecardRows } from '../../core/plan-rows';
import { PlanService } from '../../core/plan.service';
import { rowSpans } from '../../core/row-spans';
import { STEPS } from '../../core/steps';

/** Paso 6: plan consolidado, solo de lectura. */
@Component({
  selector: 'app-scorecard',
  imports: [RouterLink],
  templateUrl: './scorecard.html',
  styleUrl: './scorecard.scss',
})
export class ScorecardPage {
  private readonly planService = inject(PlanService);

  protected readonly years = PERIOD_YEARS;

  /** Filas del cuadro, con cuántas filas ocupa cada celda combinada (0 si ya está cubierta). */
  protected readonly rows = computed(() => {
    const rows = scorecardRows(this.planService.plan());
    const perspective = rowSpans(rows.map((r) => r.target.perspective));
    const objective = rowSpans(rows.map((r) => r.target.code));
    const strategy = rowSpans(rows.map((r) => r.strategy.id));
    return rows.map((row, i) => ({
      ...row,
      spans: { perspective: perspective[i], objective: objective[i], strategy: strategy[i] },
    }));
  });

  protected readonly initiatives = computed(() => {
    const rows = initiativeRows(this.planService.plan());
    const indicator = rowSpans(rows.map((r) => r.indicator.id));
    return rows.map((row, i) => ({
      ...row,
      span: indicator[i],
      years: this.years.filter((_, y) => row.initiative?.years[y]).join(', '),
    }));
  });

  /** Pasos donde se completan los datos que aparecen como "—". */
  protected readonly incompleteSteps = computed(() => {
    const incomplete: Record<number, boolean> = {
      3: this.rows().some((r) => !r.objective),
      4: this.rows().some(
        ({ indicator }) => !indicator?.baseline || this.years.some((_, y) => !indicator.targets[y]),
      ),
      5: this.initiatives().some((r) => !r.initiative?.responsible || !r.years),
    };
    return STEPS.map((step, i) => ({ ...step, number: i + 1 })).filter((s) => incomplete[s.number]);
  });
}
