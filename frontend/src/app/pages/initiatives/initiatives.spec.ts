import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlanService } from '../../core/plan.service';
import { InitiativesPage } from './initiatives';

describe('InitiativesPage', () => {
  let fixture: ComponentFixture<InitiativesPage>;
  let service: PlanService;
  const element = () => fixture.nativeElement as HTMLElement;
  const field = (label: string) =>
    element().querySelector<HTMLInputElement>(`[aria-label="${label}"]`)!;
  const click = async (input: HTMLInputElement) => {
    input.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    service = TestBed.inject(PlanService);
    ['E05', 'E09'].forEach((id) => service.toggle('strategies', id));
    fixture = TestBed.createComponent(InitiativesPage);
    await fixture.whenStable();
  });

  it('muestra las iniciativas de cada indicador elegido con su contador', () => {
    const groups = [...element().querySelectorAll('tbody')].map((b) => b.dataset['id']);
    expect(groups).toEqual(['I06', 'I07']);
    expect(element().querySelector('.counter')?.textContent?.trim()).toBe(
      '2 seleccionada(s) · deja al menos 1',
    );
  });

  it('marca los años de ejecución', async () => {
    await click(field('Ejecutar N09 en 2028'));
    expect(service.plan().initiatives.find((n) => n.id === 'N09')?.years).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('al descartar deshabilita los campos y "Ocultar descartadas" quita la fila', async () => {
    await click(field('Elegir N09'));

    const row = () => element().querySelector('tr[data-id="N09"]');
    expect(row()?.classList).toContain('discarded');
    expect(field('Responsable de N09').disabled).toBe(true);
    expect(field('Ejecutar N09 en 2027').disabled).toBe(true);

    await click(element().querySelector<HTMLInputElement>('.toolbar input')!);
    expect(row()).toBeNull();
  });
});
