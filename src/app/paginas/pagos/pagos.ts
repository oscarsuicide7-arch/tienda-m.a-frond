import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tienda } from '../../servicios/tienda';

type MetodoPago = 'Tarjeta' | 'Transferencia' | 'Efectivo';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-pagos',
  styleUrl: './pagos.css',
  templateUrl: './pagos.html',
})
export class Pagos {
  protected readonly tienda = inject(Tienda);
  protected readonly metodo = signal<MetodoPago>('Efectivo');
  protected readonly resultado = signal<{ metodo: MetodoPago; total: number } | null>(null);
  protected readonly error = signal('');

  seleccionarMetodo(metodo: MetodoPago) {
    this.metodo.set(metodo);
  }

  simularPago() {
    if (this.tienda.items().length === 0) {
      this.error.set('Agrega productos al pedido antes de simular un pago.');
      return;
    }

    this.error.set('');
    this.resultado.set({ metodo: this.metodo(), total: this.tienda.total() });
  }
}