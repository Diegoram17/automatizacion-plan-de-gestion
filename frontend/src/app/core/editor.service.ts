import { inject, Injectable, signal } from '@angular/core';
import { CATALOG, PERIOD_YEARS } from './catalog';
import { ListName, PlanData, PlanItem } from './models/plan-data';
import { PlanService } from './plan.service';

/** Elemento abierto en el formulario. */
export interface EditRequest {
  list: ListName;
  item: Partial<PlanItem> & Record<string, unknown>;
  isNew: boolean;
}

/** Valores iniciales de un elemento propio. */
const newItem = (list: ListName): Record<string, unknown> => {
  switch (list) {
    case 'factors':
    case 'objectives':
      return { description: '' };
    case 'strategies':
      return { description: '', factorIds: [], objectiveCode: CATALOG.objectives[0].code };
    case 'indicators':
      return {
        name: '',
        formula: '',
        unit: '',
        type: '',
        baseline: '',
        targets: PERIOD_YEARS.map(() => ''),
        responsible: '',
      };
    case 'initiatives':
      return { name: '', responsible: '', years: PERIOD_YEARS.map(() => false) };
  }
};

/** Abre y cierra el formulario para agregar o editar elementos desde cualquier paso. */
@Injectable({ providedIn: 'root' })
export class EditorService {
  private readonly planService = inject(PlanService);

  readonly request = signal<EditRequest | null>(null);

  edit(list: ListName, id: string): void {
    const item = (this.planService.plan()[list] as PlanItem[]).find((i) => i.id === id);
    if (item) {
      this.request.set({ list, item: { ...item }, isNew: false });
    }
  }

  /** `base` ubica el elemento nuevo, por ejemplo la estrategia de un indicador. */
  add<K extends ListName>(list: K, base: Partial<PlanData[K][number]>): void {
    this.request.set({
      list,
      item: { selected: true, ...newItem(list), ...base },
      isNew: true,
    });
  }

  close(): void {
    this.request.set(null);
  }
}
