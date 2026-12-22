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

  it('reiniciar restaura el plan de ejemplo y el avance', () => {
    writeSaved({ plan: { ...example, generalObjective: 'Mi objetivo' }, maxReached: 3, lastStep: 2 });
    const service = TestBed.inject(PlanService);

    service.reset();

    expect(service.plan()).toEqual(example);
    expect(TestBed.inject(StepperService).maxReached()).toBe(0);
    expect(TestBed.inject(StepperService).lastStep()).toBe(0);
  });
});
