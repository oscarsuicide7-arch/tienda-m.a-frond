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
  selector: 'app-catalogo',
  styleUrl: './catalogo.css',
  templateUrl: './catalogo.html',
})
export class Catalogo {
  protected tienda = inject(Tienda);

  protected busqueda = signal('');
  protected categoria = signal('todas');
  protected orden = signal<'mas-vendidos' | 'precio-asc' | 'precio-desc'>('mas-vendidos');
  protected productoModal = signal<Producto | null>(null);
  protected cantidadModal = signal(1);
  protected cantidadDisponibleModal = computed(() => {
    const producto = this.productoModal();
    if (!producto) return 0;
    const cantidadActual = this.tienda.items()
      .find(item => item.producto.id === producto.id)?.cantidad ?? 0;
    return Math.max(0, producto.stock - cantidadActual);
  });
  protected subtotalModal = computed(() =>
    (this.productoModal()?.precio ?? 0) * this.cantidadModal());

  protected categorias = computed(() => {
    const todas = this.tienda.productos().map(p => p.categoria);
    return ['todas', ...new Set(todas)];
  });

  protected filtrados = computed(() => {
    const q = this.busqueda().toLowerCase().trim();
    const cat = this.categoria();
    const productos = this.tienda.productos().filter(p => {
      const porNombre = !q || p.nombre.toLowerCase().includes(q);
      const porCat = cat === 'todas' || p.categoria.toLowerCase() === cat.toLowerCase();
      return porNombre && porCat;
    });
    if (this.orden() === 'precio-asc') {
      return [...productos].sort((a, b) => a.precio - b.precio);
    }
    if (this.orden() === 'precio-desc') {
      return [...productos].sort((a, b) => b.precio - a.precio);
    }
    return [...productos].sort((a, b) => this.prioridadVenta(a) - this.prioridadVenta(b));
  });

  protected abrirModal(producto: Producto) {
    this.productoModal.set(producto);
    this.cantidadModal.set(1);
  }

  protected cerrarModal() {
    this.productoModal.set(null);
  }

  protected cambiarCantidadModal(delta: number) {
    const producto = this.productoModal();
    if (!producto) return;
    this.cantidadModal.update(cantidad =>
      Math.max(1, Math.min(this.cantidadDisponibleModal(), cantidad + delta)));
  }

  protected confirmarAgregar() {
    const producto = this.productoModal();
    if (!producto) return;
    const cantidad = Math.min(this.cantidadModal(), this.cantidadDisponibleModal());
    for (let i = 0; i < cantidad; i++) this.tienda.agregar(producto);
    this.cerrarModal();
  }

  private prioridadVenta(producto: Producto): number {
    const texto = `${producto.nombre} ${producto.categoria}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const prioridad = PRIORIDAD_VENTAS.findIndex(marcas =>
      marcas.some(marca => texto.includes(marca)));
    return prioridad < 0 ? PRIORIDAD_VENTAS.length : prioridad;
  }
}