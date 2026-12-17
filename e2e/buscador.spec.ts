import { expect, test } from "@playwright/test";

// Tarea 2.1: buscador por cliente.

const CRITERIO =
  "Al escribir el nombre de un cliente en el buscador, la lista deja solo sus presupuestos; al borrar el texto, vuelven a aparecer todos.";

test(CRITERIO, async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");

  await page.evaluate(() => {
    const hoy = new Date().toISOString().slice(0, 10);
    const base = { conceptos: [{ nombre: "Sesión", precio: 100 }], fechaCaducidad: hoy, fechaEmision: hoy, estado: "pendiente" };
    localStorage.setItem(
      "presupuestos",
      JSON.stringify([
        { ...base, numero: "053-1", cliente: "Laura Gómez" },
        { ...base, numero: "053-2", cliente: "Pablo Ruiz" },
        { ...base, numero: "053-3", cliente: "Laura Gómez" },
      ])
    );
  });
  await page.reload();
  await page.getByRole("button", { name: "Ver lista" }).click();

  const filas = page.getByRole("row").filter({ has: page.getByRole("cell") });
  await expect(filas).toHaveCount(3);

  // Al escribir el cliente, solo quedan sus presupuestos.
  await page.getByPlaceholder("Buscar por cliente...").fill("Laura");
  await expect(filas).toHaveCount(2);
  await expect(filas.filter({ hasText: "Pablo Ruiz" })).toHaveCount(0);
  await page.screenshot({
    path: `evidencias/e2e/${testInfo.project.name}-2.1-buscador-filtrado.png`,
    fullPage: true,
  });

  // Al borrar el texto, vuelven todos.
  await page.getByPlaceholder("Buscar por cliente...").fill("");
  await expect(filas).toHaveCount(3);
});
