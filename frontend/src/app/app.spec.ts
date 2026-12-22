import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import template from '../../public/seed/plan-template.json';
import { App } from './app';
import { routes } from './app.routes';
import { PlanData } from './core/models/plan-data';
import { StepperService } from './core/stepper.service';
import { writeSaved } from './core/storage';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    });
  });

  const start = async (url: string) => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture;
  };

  const click = async (fixture: Awaited<ReturnType<typeof start>>, text: string) => {
    const buttons = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
    buttons.find((b) => b.textContent?.trim() === text)?.click();
    await fixture.whenStable();
  };

  it('muestra el título', async () => {
    const fixture = await start('/');
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain(
      'Plan de gestión',
    );
  });

  it('al abrir la aplicación vuelve al último paso visitado', async () => {
    writeSaved({ plan: template as PlanData, maxReached: 3, lastStep: 2 });

    await start('/');

    expect(TestBed.inject(Router).url).toBe('/objetivos');
  });

  it('"Reiniciar plan" pide confirmación y vuelve al paso 1', async () => {
    writeSaved({ plan: template as PlanData, maxReached: 3, lastStep: 2 });
    const fixture = await start('/objetivos');

    await click(fixture, 'Reiniciar plan');
    expect((fixture.nativeElement as HTMLElement).querySelector('dialog')?.textContent).toContain(
      '¿Reiniciar el plan?',
    );

    await click(fixture, 'Reiniciar');

    expect(TestBed.inject(Router).url).toBe('/foda');
    expect(TestBed.inject(StepperService).maxReached()).toBe(0);
  });
});
