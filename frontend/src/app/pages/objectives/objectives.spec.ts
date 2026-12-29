import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlanService } from '../../core/plan.service';
import { ObjectivesPage } from './objectives';

describe('ObjectivesPage', () => {
  let fixture: ComponentFixture<ObjectivesPage>;
  const element = () => fixture.nativeElement as HTMLElement;
  const radios = (code: string) => [
    ...element().querySelectorAll<HTMLInputElement>(`[data-code="${code}"] input`),
  ];

  const start = async (...strategyIds: string[]) => {
    const service = TestBed.inject(PlanService);
    strategyIds.forEach((id) => service.toggle('strategies', id));
    fixture = TestBed.createComponent(ObjectivesPage);
    await fixture.whenStable();
  };

  beforeEach(() => localStorage.clear());

  it('muestra el objetivo general y una fila por objetivo con sus estrategias', async () => {
    await start('E07', 'E09', 'E01');

    expect(element().querySelector('.general')?.textContent).toContain(
      TestBed.inject(PlanService).plan().generalObjective,
    );
    const rows = [...element().querySelectorAll('.row')];
    expect(rows.map((r) => r.getAttribute('data-code'))).toEqual(['OER01', 'OER06']);
    const strategies = [...rows[1].querySelectorAll('.strategies li strong')];
    expect(strategies.map((s) => s.textContent)).toEqual(['E07', 'E09']);
  });

  it('elegir otra redacción reemplaza la anterior solo en su fila', async () => {
    await start('E01', 'E07');
    const checked = (code: string) => radios(code).map((r) => r.checked);

    for (const radio of [radios('OER06')[0], radios('OER01')[0], radios('OER01')[1]]) {
      radio.click();
      await fixture.whenStable();
    }

    expect(checked('OER01')).toEqual([false, true]);
    expect(checked('OER06')).toEqual([true, false]);
    const saved = TestBed.inject(PlanService)
      .plan()
      .objectives.filter((o) => o.selected);
    expect(saved.map((o) => o.id)).toEqual(['OB02', 'OB11']);
  });

  it('avisa si no hay estrategias elegidas', async () => {
    await start();
    expect(element().querySelector('.empty')?.textContent).toContain('Aún no eliges estrategias.');
  });
});
