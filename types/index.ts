export type Ingrediente = {
  id: string;
  nombre: string;
  cantidad: number;
  unidad: string;
  precio: number;
  precioPorUnidad: number;
};

export type LineaReceta = {
  id: string;
  ingredienteId: string;
  cantidad: string;
  unidad: string; // puede ser diferente a la unidad de compra
};

export type ResultadoReceta = {
  id: string;
  nombre: string;
  total: number;
  porPieza: number;
  piezas: number;
  fecha: string;
  detalle: {
    nombre: string;
    cantidad: string;
    unidad: string;
    costoUnitario: number;
    costo: number;
  }[];
};

export type AppConfig = {
  modoPreciso: boolean;
};
