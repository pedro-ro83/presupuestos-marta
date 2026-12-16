import { expect, test } from "@playwright/test";

// Tarea 2.5: el selector de estado debe ser legible (también en iPhone).
// Se mide sobre los píxeles realmente pintados, porque WebKit ignora el fondo del
// <select> nativo y el estilo calculado (getComputedStyle) no lo refleja.

const CRITERIO =
  "El texto del selector de estado (pendiente, aceptado, rechazado) tiene un contraste de al menos 4,5:1 con su fondo.";

test(CRITERIO, async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByLabel("Fecha de caducidad")).not.toHaveValue("");

  await page.evaluate(() => {
    const hoy = new Date().toISOString().slice(0, 10);
    const base = { conceptos: [{ nombre: "Sesión", precio: 100 }], fechaCaducidad: hoy, fechaEmision: hoy };
    localStorage.setItem(
      "presupuestos",
      JSON.stringify([
        { ...base, numero: "053-1", cliente: "Cliente pendiente", estado: "pendiente" },
        { ...base, numero: "053-2", cliente: "Cliente aceptado", estado: "aceptado" },
        { ...base, numero: "053-3", cliente: "Cliente rechazado", estado: "rechazado" },
      ])
    );
  });
  await page.reload();
  await page.getByRole("button", { name: "Ver lista" }).click();

  for (const estado of ["pendiente", "aceptado", "rechazado"]) {
    const selector = page.getByRole("row").filter({ hasText: `Cliente ${estado}` }).getByRole("combobox");
    const png = (await selector.screenshot()).toString("base64");
    const colorTexto = await selector.evaluate((el) => getComputedStyle(el).color);

    // Color de fondo realmente pintado (píxel dentro de la píldora, a la izquierda del texto)
    // y color del texto, convertidos a RGB, y su contraste según WCAG.
    const contraste = await page.evaluate(
      async ({ png, colorTexto }) => {
        const img = new Image();
        img.src = `data:image/png;base64,${png}`;
        await img.decode();
        const lienzo = document.createElement("canvas");
        lienzo.width = img.width;
        lienzo.height = img.height;
        const ctx = lienzo.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const escala = img.width / (img.width / (window.devicePixelRatio || 1));
        const [r, g, b] = ctx.getImageData(Math.round(6 * escala), Math.round(img.height / 2), 1, 1).data;

        const aRgb = (css: string) => {
          const c = document.createElement("canvas").getContext("2d")!;
          c.fillStyle = css;
          c.fillRect(0, 0, 1, 1);
          const d = c.getImageData(0, 0, 1, 1).data;
          return [d[0], d[1], d[2]];
        };
        const luminancia = ([rr, gg, bb]: number[]) => {
          const [R, G, B] = [rr, gg, bb].map((v) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * R + 0.7152 * G + 0.0722 * B;
        };
        const l1 = luminancia([r, g, b]);
        const l2 = luminancia(aRgb(colorTexto));
        return { ratio: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05), fondo: [r, g, b] };
      },
      { png, colorTexto }
    );

    expect(contraste.ratio, `contraste del estado "${estado}" (fondo rgb ${contraste.fondo})`).toBeGreaterThanOrEqual(4.5);
  }

  await page.screenshot({
    path: `evidencias/e2e/${testInfo.project.name}-2.5-selector-estado-legible.png`,
    fullPage: true,
  });
});
