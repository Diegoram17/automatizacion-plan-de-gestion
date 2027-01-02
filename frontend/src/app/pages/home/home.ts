import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StepperService } from '../../core/stepper.service';
import { STEPS } from '../../core/steps';

/** Página de inicio: qué es el taller, sus pasos y qué se obtiene. */
@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  private readonly stepper = inject(StepperService);

  protected readonly steps = STEPS;

  /** Abre el paso 1 o, si ya hay avance, el último paso visitado. */
  protected readonly start = computed(() => {
    const index = this.stepper.lastStep();
    return {
      link: ['/', STEPS[index].path],
      text: this.stepper.maxReached() > 0 ? `Continuar en el paso ${index + 1}` : 'Empezar',
    };
  });

  /** Filas del plan de ejemplo que se muestran como extracto. */
  protected readonly sample = [
    {
      perspective: 'Financiera',
      objective: 'Incrementar los ingresos del local con nuevas líneas de venta.',
      indicator: 'Menús ejecutivos vendidos por mes',
      baseline: '0',
      target: '1200',
    },
    {
      perspective: 'Clientes',
      objective:
        'Elevar la satisfacción de los clientes del local con la carta y la atención en salón.',
      indicator: 'Satisfacción con la carta',
      baseline: '70 %',
      target: '90 %',
    },
    {
      perspective: 'Procesos internos',
      objective: 'Reducir el tiempo de despacho de los pedidos en horas punta.',
      indicator: 'Tiempo promedio de despacho en hora punta',
      baseline: '35 min',
      target: '18 min',
    },
  ];
}
