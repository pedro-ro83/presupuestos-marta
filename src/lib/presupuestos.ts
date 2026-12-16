export type Concepto = {
  nombre: string;
  precio: number;
};

export type EstadoPresupuesto = "pendiente" | "aceptado" | "rechazado";

export type Presupuesto = {
  numero: string;
  cliente: string;
  conceptos: Concepto[];
  fechaCaducidad: string;
  fechaEmision: string;
  estado: EstadoPresupuesto;
};

// Tipos de impuesto para autónomo en España. Cambiar aquí si la ley
// o el caso de Marta cambiasen (por ejemplo, IRPF reducido del 7%
// para nuevos autónomos en sus dos primeros años).
export const PREFIJO_NUMERO = "053-";
export const TIPO_IVA = 0.21;
export const TIPO_IRPF = 0.15;

const CLAVE_ALMACENAMIENTO = "presupuestos";

export function cargarPresupuestos(): Presupuesto[] {
  if (typeof window === "undefined") return [];
  const datos = localStorage.getItem(CLAVE_ALMACENAMIENTO);
  return datos ? JSON.parse(datos) : [];
}

export function guardarPresupuestos(presupuestos: Presupuesto[]): void {
  localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(presupuestos));
}

export function siguienteNumero(presupuestos: Presupuesto[]): string {
  if (presupuestos.length === 0) return PREFIJO_NUMERO + "1";
  const maxN = Math.max(
    ...presupuestos.map((p) => parseInt(p.numero.replace(PREFIJO_NUMERO, ""), 10))
  );
  return PREFIJO_NUMERO + (maxN + 1);
}

export function calcularTotales(conceptos: Concepto[]) {
  const base = conceptos.reduce((suma, c) => suma + c.precio, 0);
  const iva = base * TIPO_IVA;
  const irpf = base * TIPO_IRPF;
  const total = base + iva - irpf;
  return { base, iva, irpf, total };
}

export function formatoEuros(numero: number): string {
  return (
    numero.toLocaleString("es-ES", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

export function formatoFecha(fechaISO: string): string {
  const [a, m, d] = fechaISO.split("-");
  return `${d}/${m}/${a}`;
}

export function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// Días pendiente a partir de los cuales se avisa en rojo (más de 30 días sin respuesta).
export const DIAS_AVISO_PENDIENTE = 30;

export function diasDesde(fechaISO: string, hoy: string = hoyISO()): number {
  return Math.round((Date.parse(hoy) - Date.parse(fechaISO)) / 86_400_000);
}

export function estaSinRespuesta(p: Presupuesto, hoy: string = hoyISO()): boolean {
  return p.estado === "pendiente" && diasDesde(p.fechaEmision, hoy) > DIAS_AVISO_PENDIENTE;
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function filtrarPorCliente(
  presupuestos: Presupuesto[],
  busqueda: string
): Presupuesto[] {
  const termino = normalizarTexto(busqueda.trim());
  if (!termino) return presupuestos;
  return presupuestos.filter((p) => normalizarTexto(p.cliente).includes(termino));
}
