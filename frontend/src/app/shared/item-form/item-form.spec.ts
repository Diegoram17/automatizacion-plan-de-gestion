import { Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditorService } from '../../core/editor.service';
import { PlanService } from '../../core/plan.service';
import { ItemForm } from './item-form';

/** Muestra el formulario igual que la aplicación. */
@Component({
  imports: [ItemForm],
  template: '@if (request(); as r) {<app-item-form [request]="r" />}',
})
class Host {
  protected readonly request = inject(EditorService).request;
}

describe('ItemForm', () => {
  let fixture: ComponentFixture<Host>;
  let editor: EditorService;
  let service: PlanService;
  const element = () => fixture.nativeElement as HTMLElement;
  const button = (text: string) =>
    [...element().querySelectorAll('button')].find((b) => b.textContent?.trim() === text);
  const click = async (text: string) => {
    button(text)!.click();
    await fixture.whenStable();
  };
  const write = (text: string) => {
    const area = element().querySelector('textarea')!;
    area.value = text;
    area.dispatchEvent(new Event('input'));
  };
  const error = () => element().querySelector('.error')?.textContent;

  beforeEach(async () => {
    localStorage.clear();
    editor = TestBed.inject(EditorService);
    service = TestBed.inject(PlanService);
    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
  });

  it('edita un elemento del ejemplo, que no se puede eliminar', async () => {
    editor.edit('factors', 'F1');
    await fixture.whenStable();
    expect(element().querySelector('textarea')!.value).toBe(service.plan().factors[0].description);
    expect(button('Eliminar')).toBeUndefined();

    write('Texto nuevo');
    await click('Guardar');

    expect(service.plan().factors[0]).toMatchObject({ id: 'F1', description: 'Texto nuevo' });
    expect(element().querySelector('dialog')).toBeNull();
  });

  it.each([
    ['factors', 'Descripción'],
    ['strategies', 'Estrategia'],
    ['objectives', 'Objetivo de la unidad'],
    ['indicators', 'Nombre del indicador'],
    ['initiatives', 'Iniciativa'],
  ] as const)('no guarda en %s si el campo "%s" está vacío', async (list, label) => {
    const before = service.plan();
    editor.add(list, {});
    await fixture.whenStable();

    write('   ');
    await click('Guardar');

    expect(error()).toBe(`Completa el campo "${label}".`);
    expect(service.plan()).toBe(before);
  });

  it('exige un cruce válido y ubica la estrategia en su cuadrante', async () => {
    ['F1', 'O1', 'D1'].forEach((id) => service.toggle('factors', id));
    editor.add('strategies', { quadrants: ['FO'] });
    await fixture.whenStable();
    const boxes = [...element().querySelectorAll<HTMLInputElement>('.factor input')];
    expect(boxes.length).toBe(2);

    write('Estrategia propia');
    boxes[0].click();
    await click('Guardar');
    expect(error()).toBe('Marca al menos un factor interno (F o D) y uno externo (O o A).');

    boxes[1].click();
    await click('Guardar');
    expect(service.plan().strategies.at(-1)).toMatchObject({
      id: 'EP1',
      custom: true,
      selected: true,
      factorIds: ['F1', 'O1'],
      quadrants: ['FO'],
      origin: 'F1 × O1',
    });
  });

  it('al editar solo el texto de una estrategia conserva su cruce original', async () => {
    const before = service.plan().strategies.find((s) => s.id === 'E04')!;
    editor.edit('strategies', 'E04');
    await fixture.whenStable();
    write('Otro texto');
    await click('Guardar');
    expect(service.plan().strategies.find((s) => s.id === 'E04')).toEqual({
      ...before,
      description: 'Otro texto',
    });
  });

  it('una redacción propia queda elegida y reemplaza la anterior', async () => {
    service.chooseObjective('OB01');
    editor.add('objectives', { objectiveCode: 'OER01' });
    await fixture.whenStable();
    write('Mi objetivo');
    await click('Guardar');

    const selected = service.plan().objectives.filter((o) => o.selected);
    expect(selected.map((o) => o.id)).toEqual(['OBP1']);
  });

  it('elimina un elemento propio después de confirmar', async () => {
    service.add('factors', { type: 'F', description: 'Propio', selected: true });
    editor.edit('factors', 'FP1');
    await fixture.whenStable();

    await click('Eliminar');
    expect(element().textContent).toContain('¿Eliminar FP1?');
    expect(service.plan().factors.some((f) => f.id === 'FP1')).toBe(true);

    await click('Eliminar');
    expect(service.plan().factors.some((f) => f.id === 'FP1')).toBe(false);
    expect(element().querySelector('dialog')).toBeNull();
  });
});
