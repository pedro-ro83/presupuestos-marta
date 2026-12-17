import { expect, test, type Page } from "@playwright/test";

// Historia 1 "Crear" de especificacion.md: una prueba por criterio de aceptación.
// Cada prueba guarda una captura en evidencias/e2e/ (también si falla).

const CRITERIOS = {
  pocosDatos:
    "Al crear un presupuesto nuevo solo tengo que escribir los datos del cliente, los conceptos con sus precios y la fecha de caducidad; los datos de Marta, el logo, los impuestos y el número aparecen solos.",
  numero:
    "El presupuesto recién creado tiene un número que empieza por 053- y es el siguiente del último presupuesto emitido.",
  pendiente: 'El presupuesto recién creado aparece en la lista marcado como "pendiente".',
  total:
    "El total del presupuesto se calcula a partir de los conceptos y de los impuestos que marca la ley del estado español para el autónomo, sin que yo tenga que teclear el total.",
};

const NOMBRE_CAPTURA: Record<string, string> = {
  [CRITERIOS.pocosDatos]: "1-pocos-datos",
  [CRITERIOS.numero]: "2-numero-053-siguiente",
  [CRITERIOS.pendiente]: "3-estado-pendiente",
  [CRITERIOS.total]: "4-total-calculado",
};

test.describe("Historia 1: Crear", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Esperar a que la app arranque en el navegador (rellena la fecha de caducidad sola).
    await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");
  });

  test.afterEach(async ({ page }, testInfo) => {
    const nombre = NOMBRE_CAPTURA[testInfo.title];
    await page.screenshot({
      path: `evidencias/e2e/${testInfo.project.name}-${nombre}.png`,
      fullPage: true,
    });
  });

  async function rellenarPresupuesto(
    page: Page,
    cliente: string,
    conceptos: { nombre: string; precio: string }[],
    caducidad = "2026-12-31"
  ) {
    await page.getByLabel("Cliente").fill(cliente);
    for (let i = 0; i < conceptos.length; i++) {
      if (i > 0) await page.getByRole("button", { name: "+ Añadir concepto" }).click();
      await page.getByPlaceholder("Concepto").nth(i).fill(conceptos[i].nombre);
      await page.getByPlaceholder("Precio").nth(i).fill(conceptos[i].precio);
    }
    await page.getByLabel("Fecha de caducidad").fill(caducidad);
  }

  async function guardar(page: Page) {
    await page.getByRole("button", { name: "Guardar presupuesto" }).click();
  }

  test(CRITERIOS.pocosDatos, async ({ page }) => {
    // Solo escribo cliente, concepto, precio y caducidad.
    await rellenarPresupuesto(page, "Laura Gómez", [{ nombre: "Reportaje de boda", precio: "500" }]);

    // Los impuestos aparecen solos en el formulario, sin teclearlos.
    await expect(page.getByText("IVA (21%)")).toBeVisible();
    await expect(page.getByText("Retención IRPF (15%)")).toBeVisible();

    // El número aparece solo al guardar.
    await guardar(page);
    await expect(page.getByRole("cell", { name: /^053-\d+$/ })).toBeVisible();

    // Nota: el logo y los datos de Marta salen en el PDF, no en la pantalla.
    // Se comprueban en la historia 3 "Enviar" (Fase 3), no aquí.
  });

  test(CRITERIOS.numero, async ({ page }) => {
    // Hay ya presupuestos emitidos: el último es el 053-14.
    await page.evaluate(() => {
      const existentes = [
        {
          numero: "053-14",
          cliente: "Cliente previo",
          conceptos: [{ nombre: "Sesión de estudio", precio: 100 }],
          fechaCaducidad: "2026-12-31",
          fechaEmision: "2026-12-01",
          estado: "pendiente",
        },
      ];
      localStorage.setItem("presupuestos", JSON.stringify(existentes));
    });
    await page.reload();
    await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");

    await rellenarPresupuesto(page, "Pablo Ruiz", [{ nombre: "Book personal", precio: "200" }]);
    await guardar(page);

    const fila = page.getByRole("row").filter({ hasText: "Pablo Ruiz" });
    await expect(fila.getByRole("cell").first()).toHaveText("053-15");
  });

  test(CRITERIOS.pendiente, async ({ page }) => {
    await rellenarPresupuesto(page, "Ana Torres", [{ nombre: "Fotos de producto", precio: "300" }]);
    await guardar(page);

    const fila = page.getByRole("row").filter({ hasText: "Ana Torres" });
    await expect(fila.getByRole("combobox")).toHaveValue("pendiente");
  });

  test(CRITERIOS.total, async ({ page }) => {
    // Dos conceptos: 100 € + 200 € = base 300 €.
    await rellenarPresupuesto(page, "Marcos Díaz", [
      { nombre: "Sesión de retratos", precio: "100" },
      { nombre: "Edición de fotos", precio: "200" },
    ]);

    // IVA 21% = 63 €, IRPF 15% = 45 €, total = 300 + 63 - 45 = 318 €.
    await expect(page.getByText("300,00 €", { exact: true })).toBeVisible();
    await expect(page.getByText("63,00 €", { exact: true })).toBeVisible();
    await expect(page.getByText("-45,00 €", { exact: true })).toBeVisible();
    await expect(page.getByText("318,00 €", { exact: true })).toBeVisible();

    // No hay ningún campo donde teclear el total: el total es solo texto calculado.
    await expect(page.getByLabel(/total/i)).toHaveCount(0);
  });
});
