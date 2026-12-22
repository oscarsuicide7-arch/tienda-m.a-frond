import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Pedidos } from '../../servicios/pedidos';
import { PedidoListo } from './pedido-listo';

describe('PedidoListo', () => {
  let fixture: ComponentFixture<PedidoListo>;
  const pedido = {
    id: 1,
    fecha: '2026-01-01T12:00:00',
    estado: 'pendiente',
    total: '40.00',
    detalle: [{ producto_id: 1, producto: 'Producto', cantidad: 2, precio_unitario: '20.00', subtotal: '40.00' }],
  };
  const respuestaQr = {
    pedido_id: 1,
    estado: 'pendiente',
    contenido: 'https://example.com/verificar/codigo',
    qr: 'data:image/png;base64,abc',
  };
  const pedidos = {
    obtener: vi.fn(),
    qr: vi.fn(),
  };

  beforeEach(async () => {
    pedidos.obtener.mockReset().mockReturnValue(of(pedido));
    pedidos.qr.mockReset().mockReturnValue(of(respuestaQr));

    await TestBed.configureTestingModule({
      imports: [PedidoListo],
      providers: [provideRouter([]), { provide: Pedidos, useValue: pedidos }],
    }).compileComponents();

    fixture = TestBed.createComponent(PedidoListo);
    fixture.componentRef.setInput('id', '1');
  });

  it('muestra el resumen y las instrucciones de retiro', () => {
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('Pedido #1');
    expect(element.textContent).toContain('Producto');
    expect(element.textContent).toContain('$40.00');
    expect(element.textContent).toContain('muestra este código');
    expect(element.querySelector('img')?.getAttribute('src')).toBe(respuestaQr.qr);
  });

  it('genera el enlace de WhatsApp con el detalle y total del pedido', () => {
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const enlace = element.querySelector<HTMLAnchorElement>('.btn-wa');

    expect(enlace?.textContent).toContain('Terminar pago en WhatsApp');
    expect(enlace?.href).toContain('https://wa.me/593994635501?text=');
    expect(new URL(enlace!.href).searchParams.get('text')).toBe(
      'Hola Grupo M.A., quiero pagar mi pedido #1\n\nProductos:\n- Producto x2: $40.00\n\nTotal a pagar: $40.00',
    );
  });

  it('muestra y permite reintentar un error del QR sin ocultar el pedido', () => {
    pedidos.qr.mockReturnValueOnce(throwError(() => new Error('QR no disponible')));
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('Pedido #1');
    expect(element.textContent).toContain('No se pudo cargar el código QR');
    element.querySelector<HTMLButtonElement>('.instrucciones button')?.click();
    fixture.detectChanges();

    expect(element.querySelector('img')?.getAttribute('src')).toBe(respuestaQr.qr);
  });

  it('conserva el código manual si falla la imagen del QR', () => {
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(element.textContent).toContain('No se pudo mostrar el código QR');
    expect(element.querySelector('code')?.textContent).toBe(respuestaQr.contenido);
  });

  it.each([
    ['cancelado', 'no puede retirarse'],
    ['entregado', 'ya fue entregado'],
  ])('no indica retirar pedidos en estado %s', (estado, mensaje) => {
    pedidos.obtener.mockReturnValue(of({ ...pedido, estado }));
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain(mensaje);
    expect(element.querySelector('img')).toBeNull();
  });

  it('muestra el error de carga del pedido', () => {
    pedidos.obtener.mockReturnValue(throwError(() => new Error('Pedido no disponible')));
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('No se pudo cargar el pedido');
    expect(element.querySelector('button')?.textContent).toContain('Reintentar');
  });
});
