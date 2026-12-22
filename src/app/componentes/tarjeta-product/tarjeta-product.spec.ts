import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Producto } from '../../modelos/producto';
import { TarjetaProduct } from './tarjeta-product';

describe('TarjetaProduct', () => {
  let component: TarjetaProduct;
  let fixture: ComponentFixture<TarjetaProduct>;
  const productoBase: Producto = {
    id: 44,
    nombre: 'CHAMPU SEDAL ENVASE 340ML X12',
    precio: 25,
    stock: 3,
    categoria: 'Cuidado personal',
    descripcion: '',
    imagen: null,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarjetaProduct],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TarjetaProduct);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('producto', productoBase);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the product image URL provided by the store', () => {
    const imageUrl = 'https://i.postimg.cc/cH59Kp6Q/images1.jpg';
    fixture.componentRef.setInput('producto', { ...productoBase, imagen: imageUrl });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img.product-image')?.getAttribute('src')).toBe(imageUrl);
  });

  it('shows the flower fallback only when the image field is empty', () => {
    expect(fixture.nativeElement.querySelector('img.product-image')).toBeNull();
    expect(fixture.nativeElement.querySelector('.sin-imagen')?.textContent).toContain('🌸');
  });
});
