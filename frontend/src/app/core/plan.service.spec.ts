import { TestBed } from '@angular/core/testing';
import template from '../../../public/seed/plan-template.json';
import { PlanData } from './models/plan-data';
import { PlanService } from './plan.service';
import { StepperService } from './stepper.service';
import { readSaved, STORAGE_KEY, writeSaved } from './storage';

describe('PlanService', () => {
  const example = template as PlanData;

  beforeEach(() => localStorage.clear());

  it('sin datos guardados carga el plan de ejemplo', () => {
    expect(TestBed.inject(PlanService).plan()).toEqual(example);
  });

  it('recupera el plan, el último paso y los pasos alcanzados', () => {
    writeSaved({ plan: { ...example, generalObjective: 'Mi objetivo' }, maxReached: 3, lastStep: 2 });

    expect(TestBed.inject(PlanService).plan().generalObjective).toBe('Mi objetivo');
    expect(TestBed.inject(StepperService).maxReached()).toBe(3);
    expect(TestBed.inject(StepperService).lastStep()).toBe(2);
  });

  it('agrega a un plan guardado los elementos nuevos del ejemplo sin cambiar lo elegido', () => {
    const old = structuredClone(example);
    old.strategies = old.strategies.slice(0, 9);
    old.strategies[0].selected = true;
    old.indicators = old.indicators.slice(0, 12);
    old.initiatives = old.initiatives.slice(0, 18);
    writeSaved({ plan: old, maxReached: 1, lastStep: 1 });

    const expected = structuredClone(example);
    expected.strategies[0].selected = true;
    expect(TestBed.inject(PlanService).plan()).toEqual(expected);
  });

  it.each([
    ['JSON inválido', '{roto'],
    ['forma incorrecta', '{"plan": {"factors": "x"}, "maxReached": 1, "lastStep": 0}'],
    ['paso fuera de rango', JSON.stringify({ plan: example, maxReached: 9, lastStep: 0 })],
  ])('con datos ilegibles (%s) carga el plan de ejemplo', (_, raw) => {
    localStorage.setItem(STORAGE_KEY, raw);

    expect(TestBed.inject(PlanService).plan()).toEqual(example);
    expect(TestBed.inject(StepperService).maxReached()).toBe(0);
  });

  it('guarda cada cambio sin acción del usuario', () => {
    const service = TestBed.inject(PlanService);

    service.plan.update((plan) => ({ ...plan, generalObjective: 'Cambiado' }));
    TestBed.tick();

    expect(readSaved()?.plan.generalObjective).toBe('Cambiado');
  });

  it('marca y desmarca solo el elemento indicado', () => {
    const service = TestBed.inject(PlanService);
    const selected = () =>
      [...service.plan().factors, ...service.plan().strategies]
        .filter((item) => item.selected)
        .map((item) => item.id);

    service.toggle('factors', 'F1');
    service.toggle('strategies', 'E01');
    expect(selected()).toEqual(['F1', 'E01']);

    service.toggle('factors', 'F1');
    expect(selected()).toEqual(['E01']);
  });

  it('elige una sola redacción por objetivo de la organización', () => {
    const service = TestBed.inject(PlanService);

    // OB01 y OB02 son de OER01; OB03, de OER02.
    ['OB01', 'OB03', 'OB02'].forEach((id) => service.chooseObjective(id));

    const selected = service.plan().objectives.filter((o) => o.selected);
    expect(selected.map((o) => o.id)).toEqual(['OB02', 'OB03']);
  });

  it('reiniciar restaura el plan de ejemplo y el avance', () => {
    writeSaved({ plan: { ...example, generalObjective: 'Mi objetivo' }, maxReached: 3, lastStep: 2 });
    const service = TestBed.inject(PlanService);

    service.reset();

    expect(service.plan()).toEqual(example);
    expect(TestBed.inject(StepperService).maxReached()).toBe(0);
    expect(TestBed.inject(StepperService).lastStep()).toBe(0);
  });
});
