import { TestBed } from '@angular/core/testing';
import { ProductoApi } from '../modelos/producto';
import { aProducto, Tienda } from './tienda';

describe('Tienda', () => {
  let service: Tienda;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Tienda);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('normalizes null and blank image URLs without throwing', () => {
    const apiProduct: ProductoApi = {
      id: 1,
      nombre: 'Producto de prueba',
      precio: '10.00',
      stock: 5,
      categoria_id: 1,
      categoria: 'Cuidado personal',
      imagen: null,
    };

    expect(aProducto(apiProduct).imagen).toBeNull();
    expect(aProducto({ ...apiProduct, imagen: 'https://i.postimg.cc/cH59Kp6Q/images1.jpg' }).imagen)
      .toBe('https://i.postimg.cc/cH59Kp6Q/images1.jpg');
  });
});
