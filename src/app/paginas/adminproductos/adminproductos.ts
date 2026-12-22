import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { Admin } from '../../servicios/admin';
import { Tienda } from '../../servicios/tienda';
import { Categoria, Producto } from '../../modelos/producto';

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
  imports: [FormsModule, CurrencyPipe],
  selector: 'app-adminproductos',
  styleUrl: './adminproductos.css',
  templateUrl: './adminproductos.html',
})
export class AdminProductos {
  private admin = inject(Admin);
  protected tienda = inject(Tienda);

  // Lo que escribe el admin (ngModel, igual que el login)
  nombre = '';
  precio: number | null = null;
  stock: number | null = null;
  categoriaId: number | null = null;
  imagenUrl: string | null = '';


  readonly categorias = signal<Categoria[]>([]);
  readonly imagenesFallidas = signal<ReadonlySet<string>>(new Set());
  readonly guardando = signal(false);
  // Lo que se muestra en la página
  readonly editandoId = signal<number | null>(null);
  readonly exito = signal('');
  readonly error = signal('');
  readonly filtroProductos = signal<'todos' | 'mas-vendidos' | 'sin-imagen' | 'sin-stock'>('todos');
  readonly productosFiltrados = computed(() => {
    const filtro = this.filtroProductos();
    const productos = this.tienda.productos();

    if (filtro === 'sin-imagen') return productos.filter(p => !(p.imagen || '').trim());
    if (filtro === 'sin-stock') return productos.filter(p => p.stock <= 0);
    if (filtro === 'mas-vendidos') {
      return productos
        .map((producto, index) => ({ producto, index }))
        .sort((a, b) =>
          this.prioridadVenta(a.producto) - this.prioridadVenta(b.producto) || a.index - b.index)
        .map(item => item.producto);
    }
    return productos;
  });

  constructor() {
    this.admin.categorias().subscribe({
      next: lista => this.categorias.set(lista),
      error: () => this.error.set('No se pudieron cargar las categorías'),
    });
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

  mostrarImagen(producto: Producto): boolean {
    const imagen = (producto.imagen || '').trim();
    return !!imagen && !this.imagenesFallidas().has(imagen);
  }

  marcarImagenFallida(imagen: string | null): void {
    const url = (imagen || '').trim();
    if (url) this.imagenesFallidas.update(urls => new Set(urls).add(url));
  }

  guardar(form: NgForm) {
    this.exito.set('');
    this.error.set('');
    this.guardando.set(true);
    const datos = {
      nombre: this.nombre.trim(),
      precio: Number(this.precio),
      stock: Number(this.stock),
      categoria_id: Number(this.categoriaId),
      imagen_url: (this.imagenUrl || '').trim() || null,

    };
    const id = this.editandoId();
    // El mismo formulario: con id → PUT, sin id → POST
    const peticion = id
      ? this.admin.actualizarProducto(id, datos)
      : this.admin.crearProducto(datos);

    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.exito.set(id ? `Se actualizó "${datos.nombre}"` : `Se creó "${datos.nombre}"`);
        this.editandoId.set(null);
        form.resetForm();
        this.tienda.cargarProductos();   // el catálogo muestra el cambio
      },
      error: (e: HttpErrorResponse) => {   // 400, 401, 403, 404...
        this.error.set(e.error?.error ?? 'No hay conexión con la API');
      },
    });
  }

  editar(p: Producto) {
    this.editandoId.set(p.id);
    this.nombre = p.nombre;
    this.precio = p.precio;
    this.stock = p.stock;
    // La lista trae el NOMBRE de la categoría; el select necesita su id
    this.categoriaId = this.categorias()
      .find(c => c.nombre === p.categoria)?.id ?? null;
    this.imagenUrl = p.imagen ?? '';
    this.exito.set('');
    this.error.set('');
  }
  cancelar(form: NgForm) {
    this.editandoId.set(null);
    form.resetForm();
  }
  desactivar(p: Producto) {
    if (!confirm(`¿Esta seguro de desactivar "${p.nombre}"? Este ya no se verá en el catálogo.`)) return;
    this.exito.set('');
    this.error.set('');
    this.admin.desactivarProducto(p.id).subscribe({
      next: () => {
        this.exito.set(`"${p.nombre}" se desactivó`);
        if (this.editandoId() === p.id) this.editandoId.set(null);
        this.tienda.cargarProductos();   // ya no viene en GET /productos
      },
      error: (e: HttpErrorResponse) =>
        this.error.set(e.error?.error ?? 'No hay conexión con la API'),
    });
  }
}
