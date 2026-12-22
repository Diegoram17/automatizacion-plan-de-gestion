import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FodaPage } from './foda';

describe('FodaPage', () => {
  let fixture: ComponentFixture<FodaPage>;
  const element = () => fixture.nativeElement as HTMLElement;
  const card = (id: string) =>
    [...element().querySelectorAll<HTMLButtonElement>('.card')].find((c) =>
      c.textContent?.includes(id),
    )!;
  const fortalezas = () => element().querySelector('.quadrant.type-F')!;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(FodaPage);
    await fixture.whenStable();
  });

  it('muestra los factores en 4 columnas, una por tipo', () => {
    const headings = [...element().querySelectorAll('.column h4')].map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Fortalezas', 'Debilidades', 'Oportunidades', 'Amenazas']);
  });

  it('al hacer clic marca o desmarca el factor y la matriz se actualiza', async () => {
    expect(fortalezas().querySelector('.count')?.textContent?.trim()).toBe('0');

    card('F1').click();
    await fixture.whenStable();

    expect(card('F1').classList).toContain('selected');
    expect(fortalezas().querySelector('.count')?.textContent?.trim()).toBe('1');
    expect(fortalezas().textContent).toContain('F1');

    card('F1').click();
    await fixture.whenStable();

    expect(card('F1').classList).not.toContain('selected');
    expect(fortalezas().textContent).toContain('Aún no eliges ninguna.');
  });
});
