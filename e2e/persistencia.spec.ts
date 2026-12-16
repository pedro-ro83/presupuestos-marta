import { expect, test } from "@playwright/test";

// Tarea 2.3: Persistencia del estado al cerrar la aplicación.
// Criterio: cambiar el estado de un presupuesto, cerrar la aplicación, reabrir,
// y el estado sigue como se dejó.

const CRITERIO =
  "Cambiar el estado de un presupuesto, cerrar la aplicación, reabrir, y el estado sigue como se dejó.";

test(CRITERIO, async ({ page, context }, testInfo) => {
  await page.goto("/");
  await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");

  // Creo un presupuesto.
  await page.getByLabel("Cliente").fill("Elena Vidal");
  await page.getByPlaceholder("Concepto").fill("Sesión de familia");
  await page.getByPlaceholder("Precio").fill("150");
  await page.getByRole("button", { name: "Guardar presupuesto" }).click();

  // Cambio su estado a "aceptado".
  const fila = page.getByRole("row").filter({ hasText: "Elena Vidal" });
  await fila.getByRole("combobox").selectOption("aceptado");
  await expect(fila.getByRole("combobox")).toHaveValue("aceptado");

  // Cierro la aplicación (la pestaña) y la vuelvo a abrir.
  await page.close();
  const reabierta = await context.newPage();
  await reabierta.goto("/");
  await reabierta.getByRole("button", { name: "Ver lista" }).click();

  // El estado sigue como lo dejé.
  const filaReabierta = reabierta.getByRole("row").filter({ hasText: "Elena Vidal" });
  await expect(filaReabierta.getByRole("combobox")).toHaveValue("aceptado");

  await reabierta.screenshot({
    path: `evidencias/e2e/${testInfo.project.name}-2.3-estado-persiste-al-reabrir.png`,
    fullPage: true,
  });
});
