"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  type Concepto,
  type EstadoPresupuesto,
  type Presupuesto,
  calcularTotales,
  DIAS_AVISO_PENDIENTE,
  cargarPresupuestos,
  estaSinRespuesta,
  filtrarPorCliente,
  formatoEuros,
  formatoFecha,
  guardarPresupuestos,
  hoyISO,
  siguienteNumero,
} from "@/lib/presupuestos";

const conceptoVacio = (): Concepto => ({ nombre: "", precio: 0 });

const colorEstado: Record<Presupuesto["estado"], string> = {
  // Tonos 700: dan contraste >= 4,5:1 con el texto blanco (WCAG AA).
  pendiente: "bg-amber-700",
  aceptado: "bg-green-700",
  rechazado: "bg-red-700",
};

const estadosDisponibles: EstadoPresupuesto[] = ["pendiente", "aceptado", "rechazado"];

export default function Home() {
  const [vista, setVista] = useState<"nuevo" | "lista">("nuevo");
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([]);
  const [cliente, setCliente] = useState("");
  const [fechaCaducidad, setFechaCaducidad] = useState("");
  const [conceptos, setConceptos] = useState<Concepto[]>([conceptoVacio()]);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage no existe durante el renderizado en servidor */
    setPresupuestos(cargarPresupuestos());
    setFechaCaducidad(hoyISO());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const totales = calcularTotales(conceptos.filter((c) => c.precio > 0));

  function actualizarConcepto(indice: number, campo: keyof Concepto, valor: string) {
    setConceptos((anteriores) =>
      anteriores.map((concepto, i) =>
        i !== indice
          ? concepto
          : { ...concepto, [campo]: campo === "precio" ? parseFloat(valor) || 0 : valor }
      )
    );
  }

  function quitarConcepto(indice: number) {
    setConceptos((anteriores) => anteriores.filter((_, i) => i !== indice));
  }

  function resetearFormulario() {
    setCliente("");
    setFechaCaducidad(hoyISO());
    setConceptos([conceptoVacio()]);
  }

  function cambiarEstado(numero: string, estado: EstadoPresupuesto) {
    setPresupuestos((anteriores) => {
      const actualizados = anteriores.map((p) => (p.numero === numero ? { ...p, estado } : p));
      guardarPresupuestos(actualizados);
      return actualizados;
    });
  }

  function guardarPresupuesto(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const conceptosValidos = conceptos.filter((c) => c.nombre.trim() && c.precio > 0);
    if (conceptosValidos.length === 0) {
      alert("Añade al menos un concepto con nombre y precio.");
      return;
    }

    const nuevo: Presupuesto = {
      numero: siguienteNumero(presupuestos),
      cliente: cliente.trim(),
      conceptos: conceptosValidos,
      fechaCaducidad,
      fechaEmision: hoyISO(),
      estado: "pendiente",
    };

    const actualizados = [...presupuestos, nuevo];
    setPresupuestos(actualizados);
    guardarPresupuestos(actualizados);
    resetearFormulario();
    setVista("lista");
  }

  return (
    <div className="mx-auto max-w-2xl p-5">
      <header>
        <h1 className="mb-1 text-2xl font-bold">Presupuestos</h1>
      </header>

      <nav className="mb-5 flex gap-2">
        <button
          type="button"
          onClick={() => setVista("nuevo")}
          className={`rounded-md border px-4 py-2 text-sm ${
            vista === "nuevo"
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-gray-300 bg-white"
          }`}
        >
          Nuevo presupuesto
        </button>
        <button
          type="button"
          onClick={() => setVista("lista")}
          className={`rounded-md border px-4 py-2 text-sm ${
            vista === "lista"
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-gray-300 bg-white"
          }`}
        >
          Ver lista
        </button>
      </nav>

      {vista === "nuevo" && (
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <form onSubmit={guardarPresupuesto}>
            <label htmlFor="campo-cliente" className="mb-1.5 mt-3.5 block text-sm font-semibold">
              Cliente
            </label>
            <input
              id="campo-cliente"
              type="text"
              required
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              className="w-full rounded-md border border-gray-300 p-2 text-sm"
            />

            <label className="mb-1.5 mt-3.5 block text-sm font-semibold">Conceptos</label>
            <div>
              {conceptos.map((concepto, indice) => (
                <div key={indice} className="mb-2 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Concepto"
                    required
                    value={concepto.nombre}
                    onChange={(e) => actualizarConcepto(indice, "nombre", e.target.value)}
                    className="flex-[2] rounded-md border border-gray-300 p-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Precio"
                    step="0.01"
                    min="0"
                    required
                    value={concepto.precio || ""}
                    onChange={(e) => actualizarConcepto(indice, "precio", e.target.value)}
                    className="flex-1 rounded-md border border-gray-300 p-2 text-sm"
                  />
                  <button
                    type="button"
                    title="Quitar"
                    onClick={() => quitarConcepto(indice)}
                    className="rounded-md bg-red-600 px-2.5 py-2 text-white"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setConceptos((anteriores) => [...anteriores, conceptoVacio()])}
              className="mt-2 w-full rounded-md border border-dashed border-gray-300 bg-gray-100 px-3 py-2"
            >
              + Añadir concepto
            </button>

            <label htmlFor="campo-caducidad" className="mb-1.5 mt-3.5 block text-sm font-semibold">
              Fecha de caducidad
            </label>
            <input
              id="campo-caducidad"
              type="date"
              required
              value={fechaCaducidad}
              onChange={(e) => setFechaCaducidad(e.target.value)}
              className="w-full rounded-md border border-gray-300 p-2 text-sm"
            />

            <div className="mt-4.5 rounded-md bg-gray-100 p-3.5 text-sm">
              <div className="mb-1 flex justify-between">
                <span>Base imponible</span>
                <span>{formatoEuros(totales.base)}</span>
              </div>
              <div className="mb-1 flex justify-between">
                <span>IVA (21%)</span>
                <span>{formatoEuros(totales.iva)}</span>
              </div>
              <div className="mb-1 flex justify-between">
                <span>Retención IRPF (15%)</span>
                <span>-{formatoEuros(totales.irpf)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-gray-300 pt-2 text-base font-bold">
                <span>Total</span>
                <span>{formatoEuros(totales.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 w-full rounded-md bg-blue-600 p-3 text-white"
            >
              Guardar presupuesto
            </button>
          </form>
        </section>
      )}

      {vista === "lista" && (
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <input
            type="search"
            placeholder="Buscar por cliente..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="mb-4 w-full rounded-md border border-gray-300 p-2 text-sm"
          />
          {presupuestos.length === 0 ? (
            <p className="py-7 text-center text-gray-500">Todavía no hay presupuestos creados.</p>
          ) : filtrarPorCliente(presupuestos, busqueda).length === 0 ? (
            <p className="py-7 text-center text-gray-500">
              Ningún presupuesto coincide con &quot;{busqueda}&quot;.
            </p>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border-b border-gray-300 p-2 text-left text-sm">Número</th>
                  <th className="border-b border-gray-300 p-2 text-left text-sm">Cliente</th>
                  <th className="border-b border-gray-300 p-2 text-left text-sm">Fecha</th>
                  <th className="border-b border-gray-300 p-2 text-left text-sm">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filtrarPorCliente(presupuestos, busqueda)
                  .slice()
                  .reverse()
                  .map((p) => (
                    <tr
                      key={p.numero}
                      data-vencido={estaSinRespuesta(p)}
                      className={estaSinRespuesta(p) ? "bg-red-100 text-red-800" : undefined}
                    >
                      <td className="border-b border-gray-300 p-2 text-sm">{p.numero}</td>
                      <td className="border-b border-gray-300 p-2 text-sm">{p.cliente}</td>
                      <td className="border-b border-gray-300 p-2 text-sm">
                        {formatoFecha(p.fechaEmision)}
                        {estaSinRespuesta(p) && (
                          <span className="block text-xs font-semibold">
                            +{DIAS_AVISO_PENDIENTE} días sin respuesta
                          </span>
                        )}
                      </td>
                      <td className="border-b border-gray-300 p-2 text-sm">
                        {/* appearance-none: en iPhone (WebKit) el select nativo ignora el color de fondo */}
                        <span className="relative inline-block">
                          <select
                            aria-label={`Estado de ${p.numero}`}
                            value={p.estado}
                            onChange={(e) =>
                              cambiarEstado(p.numero, e.target.value as EstadoPresupuesto)
                            }
                            className={`appearance-none rounded-full border-none py-0.5 pl-2.5 pr-6 text-xs capitalize text-white ${colorEstado[p.estado]}`}
                          >
                            {estadosDisponibles.map((estado) => (
                              <option key={estado} value={estado} className="bg-white text-black">
                                {estado}
                              </option>
                            ))}
                          </select>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-white"
                          >
                            ▾
                          </span>
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}
