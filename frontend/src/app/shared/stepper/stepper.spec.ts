import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from '../../app';
import { routes } from '../../app.routes';
import { ExcelService } from '../../core/export/excel.service';
import { StepCheck, STEP_CHECKS } from '../../core/step-checks';
import { StepperService } from '../../core/stepper.service';

describe('Stepper', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  const foda: StepCheck = { errors: () => [], pending: () => [], summary: () => '' };

  const button = (text: string) =>
    [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement;

  const click = async (text: string) => {
    button(text).click();
    await fixture.whenStable();
  };

  const dialogText = () =>
    (fixture.nativeElement as HTMLElement).querySelector('dialog')?.textContent ?? '';

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: STEP_CHECKS, useValue: { foda } },
      ],
    });
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/foda');
    await fixture.whenStable();
  });

  it('deshabilita "Anterior" en el primer paso', () => {
    expect(button('Anterior').disabled).toBe(true);
  });

  it('muestra los errores y no avanza si el paso tiene errores', async () => {
    foda.errors = () => ['Elige al menos una opción en Fortalezas.'];

    await click('Siguiente');

    expect(dialogText()).toContain('Falta completar este paso');
    expect(dialogText()).toContain('Elige al menos una opción en Fortalezas.');
    expect(router.url).toBe('/foda');
    expect(TestBed.inject(StepperService).maxReached()).toBe(0);
  });

  it('pide confirmación con el resumen y los pendientes, y al confirmar avanza', async () => {
    foda.errors = () => [];
    foda.summary = () => 'Elegiste 2 fortalezas.';
    foda.pending = () => ['F1: falta revisar la redacción'];

    await click('Siguiente');

    expect(dialogText()).toContain('Elegiste 2 fortalezas.');
    expect(dialogText()).toContain('F1: falta revisar la redacción');

    await click('Continuar');

    expect(router.url).toBe('/estrategias');
    expect(TestBed.inject(StepperService).maxReached()).toBe(1);
    expect(dialogText()).toBe('');
  });

  it('en el último paso cambia "Siguiente" por la descarga en Excel', async () => {
    const download = vi.spyOn(TestBed.inject(ExcelService), 'download').mockReturnValue();
    TestBed.inject(StepperService).reach(5);
    await router.navigateByUrl('/cuadro-de-mando');
    await fixture.whenStable();

    expect(button('Descargar plan en Excel')).toBeDefined();
    expect(button('Siguiente')).toBeUndefined();

    await click('Descargar plan en Excel');
    expect(download).toHaveBeenCalledOnce();
  });
});
