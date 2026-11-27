/**
 * Test E2E 3 (trabajo final): login por el FORMULARIO y crear un Tag.
 *
 * A diferencia de los otros dos, este test hace el login como un usuario real:
 * escribe usuario y contraseña en la pantalla de login.
 * Primero comprueba que con una contraseña incorrecta aparece el error,
 * y después entra bien y crea un Tag.
 */
describe('Trabajo final - Login por formulario y crear un tag', () => {
  const nombreTag = `tag${Date.now()}`;

  it('muestra error si la contraseña es incorrecta', () => {
    cy.visit('/login');
    cy.get('[data-cy="username"]').type('admin');
    cy.get('[data-cy="password"]').type('mal');
    cy.get('[data-cy="submit"]').click();
    cy.get('[data-cy="loginError"]').should('be.visible');
  });

  it('entra con admin/admin y crea un tag', () => {
    cy.visit('/login');
    cy.get('[data-cy="username"]').type('admin');
    cy.get('[data-cy="password"]').type('admin');
    cy.get('[data-cy="submit"]').click();

    // Si el login funcionó, la app guarda el token en el sessionStorage
    cy.window().its('sessionStorage').invoke('getItem', 'jhi-authenticationToken').should('exist');

    cy.intercept('POST', '/api/tags').as('guardarTag');
    // Dentro del mismo test el sessionStorage se conserva, así que seguimos logueados
    cy.visit('/tag/new');
    cy.get('[data-cy="name"]').type(nombreTag);
    cy.get('[data-cy="entityCreateSaveButton"]').click();

    cy.wait('@guardarTag').then(({ response }) => {
      expect(response?.statusCode).to.eq(201);
      // Abrimos el detalle del tag recién creado
      cy.visit(`/tag/${response?.body.id}/view`);
    });
    cy.contains(nombreTag).should('be.visible');
  });
});
