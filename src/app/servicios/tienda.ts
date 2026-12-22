import { Injectable, computed, inject, signal, effect } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Producto, ProductoApi } from '../modelos/producto';
import { APP_URL } from '../config';

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

// Traductor: convierte lo que manda la API en lo que usa la app
export function aProducto(p: ProductoApi): Producto {
  return {
    id: p.id,
    nombre: p.nombre,
    precio: Number(p.precio),                  // "19.99" -> 19.99
    stock: p.stock,
    categoria: p.categoria,
    descripcion: `Categoría: ${p.categoria}`,
    imagen: p.imagen,
  };
}

// Traduce el error HTTP a un mensaje que el usuario entienda
export function mensajeError(e: HttpErrorResponse): string {
  if (e.status === 0) return 'Revisar la conexion';
  if (e.status === 404) return 'La ruta no existe en la API (404). Revisa la URL.';
  return `La API respondió con un error (${e.status}).`;
}

function leerCarrito(): ItemCarrito[] {
  try {
    return JSON.parse(localStorage.getItem('carrito') ?? '[]');
  } catch {
    return [];
  }
}


@Injectable({ providedIn: 'root' })
export class Tienda {
  private http = inject(HttpClient);

  // readonly productos = signal<Producto[]>(PRODUCTOS);   // ANTES
  readonly productos = signal<Producto[]>([]);              // AHORA: empieza vacía
  readonly cargando = signal(false);
  readonly error = signal('');

  readonly items = signal<ItemCarrito[]>(leerCarrito());   // ANTES: ([])


  // computed: se recalcula solo cuando cambia items()
  readonly cantidad = computed(() => this.items().reduce((suma, i) => suma + i.cantidad, 0));
  readonly total = computed(() =>
    this.items().reduce((suma, i) => suma + i.cantidad * i.producto.precio, 0));

  constructor() {
    this.cargarProductos();   // apenas se crea la Tienda, pide los productos
    effect(() => localStorage.setItem('carrito', JSON.stringify(this.items())));
  }

  cargarProductos() {
    this.cargando.set(true);
    this.error.set('');
    this.http.get<ProductoApi[]>(`${APP_URL}/productos`).subscribe({
      next: lista => {                          // 200: llegó el JSON
        this.productos.set(lista.map(aProducto));
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {        // API apagada, CORS, 404, 500...
        this.error.set(mensajeError(e));
        this.cargando.set(false);
      },
    });
  }

  buscar(id: number) {
    return this.productos().find(p => p.id === id);
  }

  agregar(p: Producto) {
    this.items.update(lista => {
      const item = lista.find(i => i.producto.id === p.id);
      if (!item) return [...lista, { producto: p, cantidad: 1 }];
      if (item.cantidad >= p.stock) return lista;          // no más que el stock
      return lista.map(i => (i === item ? { ...i, cantidad: i.cantidad + 1 } : i));
    });
  }

  quitar(id: number) {
    this.items.update(lista => lista.filter(i => i.producto.id !== id));
  }

  cambiar(id: number, delta: number) {
    this.items.update(lista => lista
      .map(i => i.producto.id !== id ? i
        : { ...i, cantidad: Math.min(i.cantidad + delta, i.producto.stock) })
      .filter(i => i.cantidad > 0));          // si llega a 0, se quita
  }
  vaciar() {
    this.items.set([]);
  }
}