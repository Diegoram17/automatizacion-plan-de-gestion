import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlanService } from '../../core/plan.service';
import { ScorecardPage } from './scorecard';

describe('ScorecardPage', () => {
  let fixture: ComponentFixture<ScorecardPage>;
  let service: PlanService;
  const element = () => fixture.nativeElement as HTMLElement;
  /** Texto de las celdas de una tabla, fila por fila. */
  const cells = (table: string) =>
    [...element().querySelectorAll(`${table} tbody tr`)].map((row) =>
      [...row.querySelectorAll('td')].map((td) => td.textContent?.replace(/\s+/g, ' ').trim()),
    );
  const notice = () => element().querySelector('.notice');

  const render = async () => {
    fixture = TestBed.createComponent(ScorecardPage);
    await fixture.whenStable();
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(PlanService);
    // E01 queda con dos indicadores: I01 e I02.
    service.toggle('strategies', 'E01');
    service.toggle('indicators', 'I11');
    const code = service.plan().strategies.find((s) => s.id === 'E01')!.objectiveCode;
    service.chooseObjective(service.plan().objectives.find((o) => o.objectiveCode === code)!.id);
  });

  it('combina las celdas repetidas y muestra línea base y metas', async () => {
    await render();
    const spans = [...element().querySelectorAll('.scorecard tbody tr:first-child td[rowspan]')];
    expect(spans.map((td) => td.getAttribute('rowspan'))).toEqual(['2', '2', '2', '2']);

    const [first, second] = cells('.scorecard');
    expect(first).toHaveLength(9);
    expect(first.slice(5)).toEqual(['0', '600', '900', '1200']);
    expect(second).toHaveLength(5);
    expect(second[0]).toContain('I02');
  });

  it('solo incluye lo elegido', async () => {
    service.toggle('indicators', 'I02');
    service.toggle('initiatives', 'N01');
    await render();
    expect(cells('.scorecard')).toHaveLength(1);
    expect(element().textContent).not.toContain('I02');
    expect(element().querySelector('.initiatives')?.textContent).not.toContain('N01');
  });

  it('muestra las iniciativas con su responsable y sus años', async () => {
    service.update('initiatives', 'N01', { responsible: 'Cocina', years: [true, false, true] });
    await render();
    const row = cells('.initiatives').find((r) => r.some((text) => text?.startsWith('N01')))!;
    expect(row.slice(-2)).toEqual(['Cocina', '2027, 2029']);
  });

  it('no muestra el aviso si el plan está completo', async () => {
    await render();
    expect(notice()).toBeNull();
  });

  it('muestra "—" y avisa que se completa en el paso 4', async () => {
    service.update('indicators', 'I01', { baseline: '', targets: ['600', '', '1200'] });
    await render();
    expect(cells('.scorecard')[0].slice(5)).toEqual(['—', '600', '—', '1200']);
    expect(notice()?.textContent).toContain('Paso 4: Indicadores y metas');
    expect(notice()?.querySelectorAll('a')).toHaveLength(1);
  });

  it('conserva la estrategia que se quedó sin indicadores', async () => {
    ['I01', 'I02'].forEach((id) => service.toggle('indicators', id));
    await render();
    expect(cells('.scorecard')[0].slice(4)).toEqual(['—', '—', '—', '—', '—']);
    expect(notice()?.textContent).toContain('Paso 4');
  });
});
