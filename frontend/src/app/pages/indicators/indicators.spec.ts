import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlanService } from '../../core/plan.service';
import { IndicatorsPage } from './indicators';

describe('IndicatorsPage', () => {
  let fixture: ComponentFixture<IndicatorsPage>;
  let service: PlanService;
  const element = () => fixture.nativeElement as HTMLElement;
  const field = (label: string) =>
    element().querySelector<HTMLInputElement | HTMLSelectElement>(`[aria-label="${label}"]`)!;
  const indicator = (id: string) => service.plan().indicators.find((i) => i.id === id)!;
  const counter = (id: string) =>
    element().querySelector(`tbody[data-id="${id}"] .counter`)?.textContent?.trim();
  const change = async (label: string, value: string) => {
    field(label).value = value;
    field(label).dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    service = TestBed.inject(PlanService);
    ['E01', 'E05'].forEach((id) => service.toggle('strategies', id));
    fixture = TestBed.createComponent(IndicatorsPage);
    await fixture.whenStable();
  });

  it('muestra los indicadores de cada estrategia elegida con su contador', () => {
    const groups = [...element().querySelectorAll('tbody')].map((b) => b.dataset['id']);
    expect(groups).toEqual(['E01', 'E05']);
    expect(counter('E01')).toBe('3 seleccionado(s) · elige 1 o 2');
    expect(counter('E05')).toBe('1 seleccionado(s) · elige 1 o 2');
    expect(field('Responsable de I06').value).toBe('Delivery');
  });

  it('al descartar deshabilita los campos y "Ocultar descartadas" quita la fila', async () => {
    field('Elegir I11').click();
    await fixture.whenStable();

    const row = () => element().querySelector('tr[data-id="I11"]');
    expect(row()?.classList).toContain('discarded');
    expect(field('Línea base de I11').disabled).toBe(true);
    expect(field('Responsable de I11').disabled).toBe(true);
    expect(counter('E01')).toBe('2 seleccionado(s) · elige 1 o 2');

    element().querySelector<HTMLInputElement>('.toolbar input')!.click();
    await fixture.whenStable();
    expect(row()).toBeNull();
  });

  it('guarda tipo, línea base, metas y responsable', async () => {
    await change('Tipo de I06', 'Hito');
    await change('Línea base de I06', ' 40 ');
    await change('Meta 2028 de I06', '20');
    await change('Responsable de I06', 'Cocina');

    expect(indicator('I06')).toMatchObject({
      type: 'Hito',
      baseline: '40',
      targets: ['28', '20', '18'],
      responsible: 'Cocina',
    });
  });
});
