import { Component, input, output } from '@angular/core';

/**
 * Ventana modal con un título y un contenido proyectado.
 * Con `confirmText` muestra "Cancelar" y el botón de confirmar; sin él, solo "Entendido".
 * Un botón con el atributo `extraAction` se muestra a la izquierda de los demás.
 */
@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.html',
  styleUrl: './dialog.scss',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class Dialog {
  readonly heading = input.required<string>();
  readonly confirmText = input<string>();
  readonly closed = output<void>();
  readonly confirmed = output<void>();
}
