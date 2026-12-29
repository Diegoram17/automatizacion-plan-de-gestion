import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { CATALOG } from '../../core/catalog';
import { EditorService, EditRequest } from '../../core/editor.service';
import { ListName, Strategy } from '../../core/models/plan-data';
import { crossOf, isCross } from '../../core/plan-edits';
import { PlanService } from '../../core/plan.service';
import { Dialog } from '../dialog/dialog';

interface Field {
  key: string;
  label: string;
  kind: 'text' | 'area' | 'objective' | 'factors';
}

/** Campos de cada tipo de elemento. El primero es el principal y es obligatorio. */
const FIELDS: Record<ListName, Field[]> = {
  factors: [{ key: 'description', label: 'Descripción', kind: 'area' }],
  strategies: [
    { key: 'description', label: 'Estrategia', kind: 'area' },
    { key: 'factorIds', label: 'Factores cruzados', kind: 'factors' },
    {
      key: 'objectiveCode',
      label: 'Objetivo de la organización al que contribuye',
      kind: 'objective',
    },
  ],
  objectives: [{ key: 'description', label: 'Objetivo de la unidad', kind: 'area' }],
  indicators: [
    { key: 'name', label: 'Nombre del indicador', kind: 'area' },
    { key: 'formula', label: 'Fórmula de cálculo', kind: 'area' },
    { key: 'unit', label: 'Unidad de medida', kind: 'text' },
  ],
  initiatives: [{ key: 'name', label: 'Iniciativa', kind: 'area' }],
};

const NAMES: Record<ListName, string> = {
  factors: 'factor',
  strategies: 'estrategia',
  objectives: 'objetivo',
  indicators: 'indicador',
  initiatives: 'iniciativa',
};

/** Lo que se avisa antes de eliminar, según lo que depende del elemento. */
const REMOVE_NOTES: Record<ListName, string> = {
  factors: 'Las estrategias que lo usan se conservan, pero sin este factor.',
  strategies: 'También se eliminarán sus indicadores y las iniciativas de esos indicadores.',
  objectives: 'Tendrás que elegir otra redacción para este objetivo.',
  indicators: 'También se eliminarán sus iniciativas.',
  initiatives: 'Esta acción no se puede deshacer.',
};

/** Formulario modal para agregar, editar o eliminar un elemento del plan. */
@Component({
  selector: 'app-item-form',
  imports: [Dialog],
  templateUrl: './item-form.html',
  styleUrl: './item-form.scss',
})
export class ItemForm {
  private readonly editor = inject(EditorService);
  private readonly planService = inject(PlanService);

  readonly request = input.required<EditRequest>();

  protected readonly objectives = CATALOG.objectives;
  protected readonly fields = computed(() => FIELDS[this.request().list]);
  protected readonly removeNote = computed(() => REMOVE_NOTES[this.request().list]);
  protected readonly heading = computed(() => {
    const { list, item, isNew } = this.request();
    return isNew ? `Agregar ${NAMES[list]}` : `Editar ${NAMES[list]} ${item.id}`;
  });
  protected readonly canRemove = computed(
    () => !this.request().isNew && !!this.request().item.custom,
  );

  /** Copia que se edita; el plan cambia recién al guardar. */
  private readonly draft = linkedSignal(() => ({ ...this.request().item }));
  protected readonly error = signal('');
  protected readonly removing = signal(false);

  /** Factores que se pueden marcar: los elegidos en el paso 1 y los que ya tenía la estrategia. */
  protected readonly factorOptions = computed(() => {
    const { item, isNew } = this.request();
    const { factorIds, quadrants } = item as unknown as Strategy;
    return this.planService.plan().factors.filter(
      (f) =>
        (f.selected || factorIds.includes(f.id)) &&
        // Al agregar desde un cuadrante, solo los tipos que lo forman.
        (!isNew || !quadrants || quadrants[0].includes(f.type)),
    );
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    afterNextRender(() => host.nativeElement.querySelector<HTMLElement>('textarea')?.focus());
  }

  protected text(key: string): string {
    return this.draft()[key] as string;
  }

  protected set(key: string, value: string): void {
    this.draft.update((draft) => ({ ...draft, [key]: value }));
  }

  protected hasFactor(id: string): boolean {
    return (this.draft()['factorIds'] as string[]).includes(id);
  }

  protected toggleFactor(id: string): void {
    this.draft.update((draft) => {
      const ids = draft['factorIds'] as string[];
      return {
        ...draft,
        factorIds: ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
      };
    });
  }

  protected save(): void {
    const { list, item, isNew } = this.request();
    const values: Record<string, unknown> = {};
    for (const { key } of this.fields()) {
      const value = this.draft()[key];
      values[key] = typeof value === 'string' ? value.trim() : value;
    }

    const main = this.fields()[0];
    if (!values[main.key]) {
      this.error.set(`Completa el campo "${main.label}".`);
      return;
    }
    if (list === 'strategies') {
      const ids = values['factorIds'] as string[];
      const { factors } = this.planService.plan();
      if (!isCross(ids, factors)) {
        this.error.set('Marca al menos un factor interno (F o D) y uno externo (O o A).');
        return;
      }
      if ([...ids].sort().join() !== [...(item['factorIds'] as string[])].sort().join()) {
        Object.assign(values, crossOf(ids, factors));
      }
    }

    if (isNew) {
      this.planService.add(list, { ...item, ...values });
    } else {
      this.planService.update(list, item.id!, values);
    }
    this.close();
  }

  protected remove(): void {
    const { list, item } = this.request();
    this.planService.remove(list, item.id!);
    this.close();
  }

  protected close(): void {
    this.editor.close();
  }
}
