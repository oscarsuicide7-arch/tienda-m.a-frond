import { Component, computed, inject, OnInit, input, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Pedidos } from '../../servicios/pedidos';
import { PedidoApi, RespuestaQR } from '../../modelos/pedido';
import { HttpErrorResponse } from '@angular/common/http';
@Component({
  imports: [CurrencyPipe,RouterLink,DatePipe],
  selector: 'app-pedido-listo',
  styleUrl: './pedido-listo.css',
  templateUrl: './pedido-listo.html',
})
export class PedidoListo implements OnInit {
  private pedidos = inject(Pedidos);

  id = input.required<string>();

  readonly pedido = signal<PedidoApi | null>(null);
  readonly qr = signal<RespuestaQR | null>(null);
  readonly errorPedido = signal('');
  readonly errorQr = signal('');
  readonly whatsappUrl = computed(() => {
    const pedido = this.pedido();
    if (!pedido) return '';

    const productos = (pedido.detalle ?? [])
      .map(item => `- ${item.producto} x${item.cantidad}: $${Number(item.subtotal).toFixed(2)}`)
      .join('\n');
    const mensaje = `Hola Grupo M.A., quiero pagar mi pedido #${pedido.id}\n\nProductos:\n${productos}\n\nTotal a pagar: $${Number(pedido.total).toFixed(2)}`;

    return `https://wa.me/593994635501?text=${encodeURIComponent(mensaje)}`;
  });

  ngOnInit(): void {
    this.cargarPedido();
    this.cargarQr();
  }

  cargarPedido() {
    this.errorPedido.set('');
    this.pedido.set(null);
    this.pedidos.obtener(Number(this.id())).subscribe({
      next: datos => this.pedido.set(datos),
      error: (e: HttpErrorResponse) =>
        this.errorPedido.set(e.error?.error ?? 'No se pudo cargar el pedido. Revisa tu conexión.'),
    });
  }

  cargarQr() {
    this.errorQr.set('');
    this.qr.set(null);
    this.pedidos.qr(Number(this.id())).subscribe({
      next: datos => this.qr.set(datos),
      error: () => this.errorQr.set('No se pudo cargar el código QR. Inténtalo de nuevo.'),
    });
  }

  imagenQrFallida() {
    this.errorQr.set('No se pudo mostrar el código QR. Inténtalo de nuevo.');
  }
}
