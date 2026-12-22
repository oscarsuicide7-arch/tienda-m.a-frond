import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tienda } from '../../servicios/tienda';
import { TarjetaProduct } from '../../componentes/tarjeta-product/tarjeta-product';
import { Producto } from '../../modelos/producto';

const PRIORIDAD_VENTAS = [
  ['sedal'],
  ['nutribela'],
  ['savital'],
  ['head & shoulders', 'head and shoulders', 'head shoulders'],
  ['cremas para peinar', 'crema para peinar'],
  ['pulp'],
  ['ducales'],
  ['trident'],
];

@Component({
  imports: [CurrencyPipe, RouterLink, TarjetaProduct],
  selector: 'app-inicio',
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio {
  protected readonly tienda = inject(Tienda);
  protected readonly destacados = computed(() => this.tienda.productos()
    .map(producto => ({ producto, prioridad: this.prioridadVenta(producto) }))
    .filter(item => item.prioridad >= 0)
    .sort((a, b) => a.prioridad - b.prioridad)
    .map(item => item.producto));
  protected readonly productoModal = signal<Producto | null>(null);
  protected readonly cantidadModal = signal(1);
  protected readonly cantidadDisponibleModal = computed(() => {
    const producto = this.productoModal();
    if (!producto) return 0;
    const cantidadActual = this.tienda.items()
      .find(item => item.producto.id === producto.id)?.cantidad ?? 0;
    return Math.max(0, producto.stock - cantidadActual);
  });
  protected readonly subtotalModal = computed(() =>
    (this.productoModal()?.precio ?? 0) * this.cantidadModal());

  private prioridadVenta(producto: Producto): number {
    const texto = `${producto.nombre} ${producto.categoria}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return PRIORIDAD_VENTAS.findIndex(marcas =>
      marcas.some(marca => texto.includes(marca)));
  }

  abrirModal(producto: Producto) {
    this.productoModal.set(producto);
    this.cantidadModal.set(1);
  }

  cerrarModal() {
    this.productoModal.set(null);
  }

  cambiarCantidadModal(delta: number) {
    const producto = this.productoModal();
    if (!producto) return;
    this.cantidadModal.update(cantidad =>
      Math.max(1, Math.min(this.cantidadDisponibleModal(), cantidad + delta)));
  }

  confirmarAgregar() {
    const producto = this.productoModal();
    if (!producto) return;
    const cantidad = Math.min(this.cantidadModal(), this.cantidadDisponibleModal());
    for (let i = 0; i < cantidad; i++) this.tienda.agregar(producto);
    this.cerrarModal();
  }
}
