import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlanService } from '../../core/plan.service';
import { StrategiesPage } from './strategies';

describe('StrategiesPage', () => {
  let fixture: ComponentFixture<StrategiesPage>;
  const element = () => fixture.nativeElement as HTMLElement;
  /** Códigos de las tarjetas dentro de una zona de la página. */
  const codes = (zone: string) =>
    [...element().querySelectorAll(`${zone} .card .code`)].map((c) => c.textContent?.trim());
  const card = (id: string) =>
    [...element().querySelectorAll<HTMLButtonElement>('.card')].find(
      (c) => c.querySelector('.code')?.textContent?.trim() === id,
    )!;

  const plan = () => TestBed.inject(PlanService).plan();

  const start = async (...factorIds: string[]) => {
    const service = TestBed.inject(PlanService);
    factorIds.forEach((id) => service.toggle('factors', id));
    fixture = TestBed.createComponent(StrategiesPage);
    await fixture.whenStable();
  };

  beforeEach(() => localStorage.clear());

  it('agrupa las elegibles por cuadrante y deja el resto en "Otras opciones"', async () => {
    await start('F2', 'O2', 'D4', 'A1');

    expect(codes('.group[data-quadrant="FO"]')).toEqual(['E01']);
    expect(codes('.group[data-quadrant="DA"]')).toEqual(['E04']);
    expect(codes('.group[data-quadrant="DO"]')).toEqual(['E10']);
    expect(element().querySelector('.group[data-quadrant="FA"]')).toBeNull();
    const eligible = ['E01', 'E04', 'E10'];
    const rest = plan()
      .strategies.map((s) => s.id)
      .filter((id) => !eligible.includes(id));
    expect(codes('.others')).toEqual(rest);
  });

  it('la tarjeta muestra cuadrantes, objetivo y factores, con los no elegidos tachados', async () => {
    await start('D4', 'A1');

    const tags = [...card('E04').querySelectorAll('.tag')].map((t) => t.textContent?.trim());
    expect(tags).toEqual(['FA', 'DA']);
    expect(card('E04').textContent).toContain('OER03');
    expect(card('E04').textContent).toContain('Incrementar la participación');
    expect(card('E04').querySelectorAll('.factor').length).toBe(3);
    const crossed = [...card('E04').querySelectorAll('s strong')].map((s) => s.textContent);
    expect(crossed).toEqual(['F4']);
  });

  it.each([
    ['elegible', 'E01', 'FO'],
    ['de "Otras opciones"', 'E05', 'DO'],
  ])('al elegir una estrategia %s aparece en la matriz', async (_, id, quadrant) => {
    await start('F2', 'O2');
    const cell = () => element().querySelector(`.matrix [data-quadrant="${quadrant}"]`)!;
    expect(cell().textContent).not.toContain(id);

    card(id).click();
    await fixture.whenStable();
    expect(card(id).getAttribute('aria-pressed')).toBe('true');
    expect(cell().textContent).toContain(id);

    card(id).click();
    await fixture.whenStable();
    expect(cell().textContent).not.toContain(id);
  });

  it('avisa si no hay estrategias elegibles', async () => {
    await start('F1', 'O1');

    expect(element().querySelector('.no-strategies')?.textContent?.trim()).toBe(
      'No hay estrategias para tus factores. Puedes agregar una desde la matriz cruzada.',
    );
    expect(codes('.others').length).toBe(plan().strategies.length);
  });
});
