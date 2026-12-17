import { expect, test } from "@playwright/test";

// Tarea 2.2: cambio de estado pendiente/aceptado/rechazado.

const CRITERIO =
  "Marta cambia el estado de un presupuesto y ve el nuevo estado actualizado en la lista al instante.";

test(CRITERIO, async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");

  await page.getByLabel("Cliente").fill("Ana Torres");
  await page.getByPlaceholder("Concepto").fill("Fotos de producto");
  await page.getByPlaceholder("Precio").fill("300");
  await page.getByRole("button", { name: "Guardar presupuesto" }).click();

  const selector = page.getByRole("row").filter({ hasText: "Ana Torres" }).getByRole("combobox");
  await expect(selector).toHaveValue("pendiente");

  // Sin recargar: el nuevo estado se ve al instante.
  await selector.selectOption("aceptado");
  await expect(selector).toHaveValue("aceptado");
  await selector.selectOption("rechazado");
  await expect(selector).toHaveValue("rechazado");

  await page.screenshot({
    path: `evidencias/e2e/${testInfo.project.name}-2.2-cambio-estado-instantaneo.png`,
    fullPage: true,
  });
});
