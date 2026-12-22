import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { of } from 'rxjs';
import { Producto } from '../../modelos/producto';
import { Admin } from '../../servicios/admin';
import { Tienda } from '../../servicios/tienda';
import { AdminProductos } from './adminproductos';

describe('AdminProductos', () => {
  let component: AdminProductos;
  let fixture: ComponentFixture<AdminProductos>;
  const productos = signal<Producto[]>([]);
  const tienda = {
    productos,
    cargando: signal(false),
    cargarProductos: vi.fn(),
  };
  const admin = {
    categorias: () => of([]),
    crearProducto: vi.fn(() => of({})),
    actualizarProducto: vi.fn(() => of({})),
  };
  const producto = (id: number, nombre: string, imagen: string | null, stock = 5): Producto => ({
    id,
    nombre,
    precio: 10,
    stock,
    categoria: 'Cuidado personal',
    descripcion: '',
    imagen,
  });

  beforeEach(async () => {
    productos.set([
      producto(1, 'Producto común', null),
      producto(2, 'Ducales', 'https://example.com/ducales.jpg'),
      producto(3, 'Nutribela', '   ', 0),
    ]);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [AdminProductos],
      providers: [
        { provide: Admin, useValue: admin },
        { provide: Tienda, useValue: tienda },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminProductos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ordena los productos prioritarios y mantiene los demás al final', () => {
    component.filtroProductos.set('mas-vendidos');

    expect(component.productosFiltrados().map(p => p.nombre))
      .toEqual(['Nutribela', 'Ducales', 'Producto común']);
  });

  it('filtra imágenes vacías y productos sin stock', () => {
    component.filtroProductos.set('sin-imagen');
    expect(component.productosFiltrados().map(p => p.id)).toEqual([1, 3]);

    component.filtroProductos.set('sin-stock');
    expect(component.productosFiltrados().map(p => p.id)).toEqual([3]);
  });

  it('muestra la flor cuando falta o falla la imagen', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.product-thumbnail.placeholder')?.textContent).toContain('🌸');

    element.querySelector<HTMLImageElement>('.product-thumbnail:not(.placeholder)')
      ?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(element.querySelectorAll('.product-thumbnail.placeholder')).toHaveLength(3);
  });

  it('guarda una imagen vacía como null y siempre libera el botón', () => {
    component.nombre = 'Producto de prueba';
    component.precio = 3;
    component.stock = 5;
    component.categoriaId = 1;
    component.imagenUrl = null;
    fixture.detectChanges();
    const form = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);

    component.guardar(form);

    expect(admin.crearProducto).toHaveBeenCalledWith(expect.objectContaining({ imagen_url: null }));
    expect(component.guardando()).toBe(false);
  });
});
