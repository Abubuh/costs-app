export const fmt = (n: number) => Number(n || 0).toFixed(2);
export const uid = () => Math.random().toString(36).slice(2, 9);

export const UNITS = ["kg", "g", "L", "ml", "pz", "taza", "cdta", "cda", "paq"];

// Unidades que la app puede convertir automáticamente
// Factor: cuántas unidades base (g o ml) hay en 1 de esta unidad
const FACTORES: Record<string, number> = {
  kg:  1000,  // 1 kg = 1000 g
  g:   1,
  L:   1000,  // 1 L = 1000 ml
  ml:  1,
};

// Grupos de unidades compatibles
const GRUPOS: Record<string, string> = {
  kg: "peso", g: "peso",
  L:  "vol",  ml: "vol",
};

/**
 * Convierte `cantidad` de `unidadOrigen` a `unidadDestino`.
 * Devuelve null si la conversión no es posible (distintos grupos).
 */
export function convertir(
  cantidad: number,
  unidadOrigen: string,
  unidadDestino: string
): number | null {
  if (unidadOrigen === unidadDestino) return cantidad;

  const grupoOrigen  = GRUPOS[unidadOrigen];
  const grupoDestino = GRUPOS[unidadDestino];

  if (!grupoOrigen || !grupoDestino || grupoOrigen !== grupoDestino) return null;

  const enBase = cantidad * FACTORES[unidadOrigen];
  return enBase / FACTORES[unidadDestino];
}

/**
 * Calcula el costo de usar `cantidadUsada unidadUsada` de un ingrediente
 * que fue comprado a `precioPorUnidadCompra unidadCompra`.
 * Devuelve null si no puede convertir.
 */
export function calcularCosto(
  cantidadUsada: number,
  unidadUsada: string,
  precioPorUnidadCompra: number,
  unidadCompra: string
): number | null {
  if (unidadUsada === unidadCompra) {
    return cantidadUsada * precioPorUnidadCompra;
  }

  // Convierte la cantidad usada a la unidad de compra
  const cantidadConvertida = convertir(cantidadUsada, unidadUsada, unidadCompra);
  if (cantidadConvertida === null) return null;

  return cantidadConvertida * precioPorUnidadCompra;
}

/**
 * Devuelve las unidades compatibles con una unidad dada (incluye la misma).
 */
export function unidadesCompatibles(unidad: string): string[] {
  const grupo = GRUPOS[unidad];
  if (!grupo) return [unidad];
  return Object.entries(GRUPOS)
    .filter(([, g]) => g === grupo)
    .map(([u]) => u);
}

/**
 * Formatea una fecha ISO a texto legible en español.
 */
export function formatFecha(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
}
