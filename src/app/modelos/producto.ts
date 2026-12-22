export interface Producto {
    id: number;
    nombre: string;
    stock: number;
    descripcion: string;
    precio: number;
    categoria: string;
    imagen: string | null;  // viene del JOIN con imagenes

}


export interface ProductoApi {
    id: number;
    nombre: string;
    precio: string;        // PostgreSQL manda NUMERIC como texto: "19.99"
    stock: number;
    categoria_id: number;
    categoria: string;     // viene del JOIN con categorias
    imagen: string | null;  // GET /productos devuelve este campo
    imagen_url?: string | null;
}

export interface Categoria {
    id: number;
    nombre: string;
}

export interface ProductoNuevo {
    nombre: string;
    stock: number;
    precio: number;
    categoria_id: number;
    imagen_url?: string | null;
}