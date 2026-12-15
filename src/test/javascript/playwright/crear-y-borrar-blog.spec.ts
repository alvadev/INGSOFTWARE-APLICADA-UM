import { expect, test } from '@playwright/test';

/**
 * Test E2E en Playwright: crear un Blog y después borrarlo.
 *
 * Pasos:
 * 1. LOGIN POR API: con `request` (un cliente HTTP que trae Playwright) hacemos
 *    POST /api/authenticate con admin/admin. El servidor devuelve un token JWT.
 * 2. Guardamos el token en el sessionStorage del navegador, que es donde la app
 *    Angular de JHipster lo busca. Así la app arranca ya logueada.
 * 3. Desde la lista de blogs, apretamos "Crear", completamos el formulario y
 *    verificamos que el blog nuevo aparece en la lista.
 * 4. Lo borramos desde la lista y verificamos que ya no aparece.
 *
 * Los elementos se buscan con getByTestId(), que en playwright.config.ts está
 * configurado para usar el atributo data-cy (no ids ni clases CSS, que cambian más).
 * Playwright espera solo a que cada elemento aparezca: no hacen falta "sleeps".
 */
test('crear un blog y después borrarlo (login por API)', async ({ page, request }) => {
  // Nombre único, para no confundirlo con blogs de corridas anteriores
  const nombreBlog = `Blog Playwright ${Date.now()}`;

  // 1. Login por API
  const respuesta = await request.post('/api/authenticate', {
    data: { username: 'admin', password: 'admin' },
  });
  expect(respuesta.status()).toBe(200);
  const { id_token: token } = await respuesta.json();

  // 2. Antes de que cargue cualquier página, guardamos el token en el navegador
  await page.addInitScript(valor => {
    window.sessionStorage.setItem('jhi-authenticationToken', JSON.stringify(valor));
  }, token);

  // 3. Crear el blog desde la pantalla: abrimos la lista y apretamos "Crear nuevo Blog"
  await page.goto('/blog');
  await page.getByTestId('entityCreateButton').click();
  await expect(page.getByTestId('BlogCreateUpdateHeading')).toBeVisible();
  await page.getByTestId('name').fill(nombreBlog);
  await page.getByTestId('handle').fill('playwright');

  // Apretamos "Guardar" y esperamos la respuesta del backend: 201 = creado
  const guardado = page.waitForResponse(r => r.url().endsWith('/api/blogs') && r.request().method() === 'POST');
  await page.getByTestId('entityCreateSaveButton').click();
  expect((await guardado).status()).toBe(201);

  // Después de guardar, la app vuelve a la lista: buscamos la fila de nuestro blog
  const filaDelBlog = page.getByTestId('entityTable').filter({ hasText: nombreBlog });
  await expect(filaDelBlog).toBeVisible();

  // 4. Borrar el blog: botón "Eliminar" de esa fila y confirmar en el diálogo
  await filaDelBlog.getByTestId('entityDeleteButton').click();
  await expect(page.getByTestId('blogDeleteDialogHeading')).toBeVisible();
  await page.getByTestId('entityConfirmDeleteButton').click();

  // El blog ya no tiene que estar en la lista
  await expect(filaDelBlog).toHaveCount(0);
});
