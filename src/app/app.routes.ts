import { Routes } from '@angular/router';
import { Catalogo } from './paginas/catalogo/catalogo';
import { DetalleProducto } from './paginas/detalle-producto/detalle-producto';
import { Carrito } from './paginas/carrito/carrito';
import { NoEncontrado } from './paginas/no-encontrado/no-encontrado';
import { Inicio } from './paginas/inicio/inicio';
import { Pagos } from './paginas/pagos/pagos';
import { Login } from './paginas/login/login';
import { MiCuenta } from './paginas/mi-cuenta/mi-cuenta';
import { authGuard } from './guards/auth-guard';
import { AdminProductos } from './paginas/adminproductos/adminproductos';
import { PedidoListo } from './paginas/pedido-listo/pedido-listo';
import { AdminPedidos } from './paginas/admin-pedidos/admin-pedidos';
import { Entregar } from './paginas/entregar/entregar';
import { SessionGuard } from './guards/session-guard';

export const routes: Routes = [
{ path: '', component: Inicio, title: 'Grupo M.A.' },
  { path: 'catalogo', component: Catalogo, title: 'Catálogo · Grupo M.A.' },
  { path: 'producto/:id', component: DetalleProducto, title: 'Producto · Grupo M.A.' },
  { path: 'carrito', component: Carrito, title: 'Carrito · Grupo M.A.' },
  { path: 'login', component: Login, title: 'Ingresar · Grupo M.A.', data: { encabezado: false, piePagina: false } },
  {path: 'micuenta',component:MiCuenta, title: 'Mi cuenta · Grupo M.A.',    canActivate: [SessionGuard] },
  {path: 'pagos',component:Pagos, title: 'Pago simulado · Grupo M.A.',canActivate: [SessionGuard]},
  {path: 'pedido/:id',component:PedidoListo, title: 'Pedido · Grupo M.A.', canActivate: [SessionGuard]},
  {path: 'adminpedidos',component:AdminPedidos, title: 'Administrar pedidos · Grupo M.A.',canActivate: [authGuard]},
  {path: 'adminproductos',component:AdminProductos, title: 'Administrar productos · Grupo M.A.',canActivate: [authGuard]},
  { path: 'entregar', component: Entregar, canActivate: [authGuard] },
  { path: '**', component: NoEncontrado, title: 'No encontrado' },

];
