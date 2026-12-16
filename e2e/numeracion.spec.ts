import { expect, test, type Page } from "@playwright/test";

// Tarea 1.2 (regresión) y 3.4: la numeración 053- avanza sin saltos ni repeticiones
// al crear 10 presupuestos seguidos.

async function crearNuevo(page: Page, n: number) {
  await page.getByRole("button", { name: "Nuevo presupuesto" }).click();
  await page.getByLabel("Cliente").fill(`Cliente ${n}`);
  await page.getByPlaceholder("Concepto").fill(`Sesión ${n}`);
  await page.getByPlaceholder("Precio").fill("100");
  await page.getByRole("button", { name: "Guardar presupuesto" }).click();
  await expect(page.getByRole("cell", { name: `Cliente ${n}`, exact: true })).toBeVisible();
}

async function numerosDeLaLista(page: Page): Promise<string[]> {
  const celdas = page.getByRole("row").filter({ has: page.getByRole("cell") }).locator("td:first-child");
  return celdas.allTextContents();
}

function esperados(cantidad: number): string[] {
  return Array.from({ length: cantidad }, (_, i) => `053-${i + 1}`);
}

test("La numeración es correlativa, sin huecos ni repetidos, al crear 10 presupuestos seguidos", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");

  for (let n = 1; n <= 10; n++) {
    await crearNuevo(page, n);
  }

  const numeros = await numerosDeLaLista(page);
  expect(numeros).toHaveLength(10);
  // Sin repetidos.
  expect(new Set(numeros).size).toBe(10);
  // Correlativos y sin huecos: 053-1 ... 053-10 (la lista se muestra del más nuevo al más antiguo).
  expect([...numeros].sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)))).toEqual(esperados(10));

  await page.screenshot({
    path: `evidencias/e2e/${testInfo.project.name}-1.2-numeracion-10-correlativos.png`,
    fullPage: true,
  });
});

// PENDIENTE (tarea 3.4 "Duplicar un presupuesto"): la app todavía no tiene el botón "Duplicar".
// Cuando exista, quitar `.fixme` y ajustar el nombre del botón si hiciera falta.
test.fixme("La numeración sigue correlativa al mezclar presupuestos nuevos y duplicados (10 seguidos)", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");

  // Secuencia de 10: alterna nuevo y duplicado de un presupuesto ya existente.
  for (let n = 1; n <= 10; n++) {
    if (n % 2 === 1) {
      await crearNuevo(page, n);
    } else {
      await page.getByRole("row").filter({ hasText: "Cliente 1" }).getByRole("button", { name: "Duplicar" }).click();
    }
  }

  const numeros = await numerosDeLaLista(page);
  expect(numeros).toHaveLength(10);
  expect(new Set(numeros).size).toBe(10);
  expect([...numeros].sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)))).toEqual(esperados(10));
});
