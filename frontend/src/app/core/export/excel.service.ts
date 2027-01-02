import { inject, Injectable } from '@angular/core';
import { PERIOD_YEARS } from '../catalog';
import { PlanService } from '../plan.service';
import { planSheets } from './plan-sheets';
import { buildXlsx } from './xlsx';

const MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Descarga el plan en un archivo .xlsx generado en el navegador. */
@Injectable({ providedIn: 'root' })
export class ExcelService {
  private readonly planService = inject(PlanService);

  download(): void {
    const content = buildXlsx(planSheets(this.planService.plan()));
    const url = URL.createObjectURL(new Blob([content], { type: MIME_TYPE }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `plan-de-gestion-${PERIOD_YEARS[0]}-${PERIOD_YEARS.at(-1)}.xlsx`;
    link.click();
    // Se libera después, para no cortar la descarga.
    setTimeout(() => URL.revokeObjectURL(url));
  }
}
