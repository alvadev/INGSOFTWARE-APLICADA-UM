/**
 * Test E2E 2 (trabajo final): crear un Post dentro de un Blog.
 *
 * 1. Login por API (POST /api/authenticate) para obtener el token JWT.
 * 2. Con ese token crea un Blog también por API (POST /api/blogs).
 *    Así el test no depende de datos que ya existan.
 * 3. Por la pantalla crea un Post, elige ese Blog en el desplegable
 *    (relación ManyToOne Post -> Blog) y verifica el detalle del Post.
 */
describe('Trabajo final - Crear un post en un blog (login por API)', () => {
  let token: string;
  const nombreBlog = `Blog para posts ${Date.now()}`;
  const tituloPost = `Post Cypress ${Date.now()}`;

  before(() => {
    cy.request('POST', '/api/authenticate', { username: 'admin', password: 'admin' })
      .then(respuesta => {
        token = respuesta.body.id_token;
        return cy.request({
          method: 'POST',
          url: '/api/blogs',
          headers: { Authorization: `Bearer ${token}` },
          body: { name: nombreBlog, handle: 'posts' },
        });
      })
      .its('status')
      .should('eq', 201);
  });

  it('crea un post asociado al blog', () => {
    // Escuchamos el pedido que hace la pantalla al guardar, para leer el id nuevo
    cy.intercept('POST', '/api/posts').as('guardarPost');

    cy.visit('/post/new', {
      onBeforeLoad(ventana) {
        ventana.sessionStorage.setItem('jhi-authenticationToken', JSON.stringify(token));
      },
    });

    cy.get('[data-cy="title"]').type(tituloPost);
    cy.get('[data-cy="content"]').type('Contenido escrito por Cypress');
    cy.get('[data-cy="date"]').type('2026-11-27T10:30');
    cy.get('[data-cy="blog"]').select(nombreBlog);
    cy.get('[data-cy="entityCreateSaveButton"]').click();

    cy.wait('@guardarPost').then(({ response }) => {
      expect(response?.statusCode).to.eq(201);
      // Abrimos el detalle del post recién creado
      cy.visit(`/post/${response?.body.id}/view`, {
        onBeforeLoad(ventana) {
          ventana.sessionStorage.setItem('jhi-authenticationToken', JSON.stringify(token));
        },
      });
    });

    cy.contains(tituloPost).should('be.visible');
    cy.contains(nombreBlog).should('be.visible');
  });
});
