import { expect, test, type Page } from "@playwright/test";

// Tarea 2.4: marcar en rojo los presupuestos pendientes con más de 30 días.
// No se espera 30 días: se siembran presupuestos con fecha de emisión de hace 31, 30 y 5 días.

const CRITERIO =
  "Un presupuesto pendiente cuya fecha de emisión es de hace más de 30 días se muestra en rojo en la lista; con 30 días o menos, o si está aceptado o rechazado, no se marca.";

type Semilla = { numero: string; cliente: string; diasAtras: number; estado: string };

async function sembrar(page: Page, semillas: Semilla[]) {
  await page.evaluate((datos) => {
    const fechaHace = (dias: number) =>
      new Date(Date.now() - dias * 86_400_000).toISOString().slice(0, 10);
    const presupuestos = datos.map((s) => ({
      numero: s.numero,
      cliente: s.cliente,
      conceptos: [{ nombre: "Sesión de fotos", precio: 100 }],
      fechaCaducidad: fechaHace(-30),
      fechaEmision: fechaHace(s.diasAtras),
      estado: s.estado,
    }));
    localStorage.setItem("presupuestos", JSON.stringify(presupuestos));
  }, semillas);
}

test(CRITERIO, async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");

  await sembrar(page, [
    { numero: "053-1", cliente: "Pendiente hace 31 días", diasAtras: 31, estado: "pendiente" },
    { numero: "053-2", cliente: "Pendiente hace 30 días", diasAtras: 30, estado: "pendiente" },
    { numero: "053-3", cliente: "Pendiente hace 5 días", diasAtras: 5, estado: "pendiente" },
    { numero: "053-4", cliente: "Aceptado hace 31 días", diasAtras: 31, estado: "aceptado" },
    { numero: "053-5", cliente: "Rechazado hace 31 días", diasAtras: 31, estado: "rechazado" },
  ]);
  await page.reload();
  await page.getByRole("button", { name: "Ver lista" }).click();

  const fila = (cliente: string) => page.getByRole("row").filter({ hasText: cliente });

  // Pendiente hace 31 días: en rojo.
  await expect(fila("Pendiente hace 31 días")).toHaveAttribute("data-vencido", "true");
  await expect(fila("Pendiente hace 31 días")).toHaveClass(/bg-red/);

  // Con 30 días o menos, o aceptado/rechazado: sin marcar.
  for (const cliente of [
    "Pendiente hace 30 días",
    "Pendiente hace 5 días",
    "Aceptado hace 31 días",
    "Rechazado hace 31 días",
  ]) {
    await expect(fila(cliente)).not.toHaveAttribute("data-vencido", "true");
    await expect(fila(cliente)).not.toHaveClass(/bg-red/);
  }

  // Al aceptarlo deja de estar en rojo.
  await fila("Pendiente hace 31 días").getByRole("combobox").selectOption("aceptado");
  await expect(fila("Pendiente hace 31 días")).not.toHaveAttribute("data-vencido", "true");
  await fila("Pendiente hace 31 días").getByRole("combobox").selectOption("pendiente");
  await expect(fila("Pendiente hace 31 días")).toHaveAttribute("data-vencido", "true");

  await page.screenshot({
    path: `evidencias/e2e/${testInfo.project.name}-2.4-pendientes-30-dias-en-rojo.png`,
    fullPage: true,
  });
});
