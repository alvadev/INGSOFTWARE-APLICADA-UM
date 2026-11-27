/**
 * Test E2E 1 (trabajo final): crear un Blog desde la pantalla.
 *
 * 1. Hace LOGIN POR API: POST /api/authenticate con usuario y contraseña.
 *    El servidor devuelve un token JWT (id_token).
 * 2. Guarda ese token en el sessionStorage del navegador, que es donde la app
 *    Angular de JHipster lo busca. Así la app ya arranca logueada, sin pasar
 *    por el formulario de login.
 * 3. Completa el formulario de "nuevo Blog", lo guarda y verifica que aparece en la lista.
 */
describe('Trabajo final - Crear un blog (login por API)', () => {
  let token: string;
  const nombreBlog = `Blog Cypress ${Date.now()}`;

  before(() => {
    cy.request('POST', '/api/authenticate', { username: 'admin', password: 'admin' }).then(respuesta => {
      expect(respuesta.status).to.eq(200);
      token = respuesta.body.id_token;
    });
  });

  it('crea un blog y lo muestra en la lista', () => {
    // Escuchamos el pedido que hace la pantalla al apretar "Guardar"
    cy.intercept('POST', '/api/blogs').as('guardarBlog');

    cy.visit('/blog/new', {
      onBeforeLoad(ventana) {
        ventana.sessionStorage.setItem('jhi-authenticationToken', JSON.stringify(token));
      },
    });

    cy.get('[data-cy="BlogCreateUpdateHeading"]').should('be.visible');
    cy.get('[data-cy="name"]').type(nombreBlog);
    cy.get('[data-cy="handle"]').type('cypress');
    cy.get('[data-cy="entityCreateSaveButton"]').click();

    // El backend tiene que responder 201 (Created)
    cy.wait('@guardarBlog').its('response.statusCode').should('eq', 201);

    // Abrimos la lista de blogs y buscamos el que creamos
    cy.visit('/blog', {
      onBeforeLoad(ventana) {
        ventana.sessionStorage.setItem('jhi-authenticationToken', JSON.stringify(token));
      },
    });
    cy.get('[data-cy="entityTable"]').should('contain', nombreBlog);
  });
});
