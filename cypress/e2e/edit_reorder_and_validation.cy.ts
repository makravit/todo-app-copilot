describe('Edit reordering & validation errors', () => {
  it('reorders after editing priority', () => {
    cy.visit('/');
    cy.get('#task-title').type('Medium task');
    cy.get('button[type="submit"]').click();
    cy.get('#task-title').type('Low task');
    cy.get('#task-priority').select('3');
    cy.get('button[type="submit"]').click();
    // Edit low task to High priority -> should move before medium task
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findAllByRole('button', { name: /Edit task/i }).last().click();
    });
    cy.get('form[aria-label*="Edit"]').within(() => {
      cy.get('select').select('1');
      cy.findByRole('button', { name: /Save changes/i }).click();
    });
    cy.findByRole('list', { name: /pending tasks/i }).children().then(items => {
      const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
      expect(titles[0]).to.equal('Low task');
    });
  });
  it('shows validation error for empty title', () => {
    cy.visit('/');
    cy.get('#task-title').invoke('removeAttr', 'required').clear();
    cy.get('button[type="submit"]').click();
    // Wait for validation error to appear
    cy.get('#task-title-error[role="alert"]', { timeout: 4000 }).should('contain.text', 'Title required');
  });
  it('rejects overly long title', () => {
    cy.visit('/');
    const longTitle = 'x'.repeat(201);
    cy.get('#task-title').invoke('removeAttr', 'maxlength').type(longTitle);
    cy.get('button[type="submit"]').click();
    // Wait for validation error to appear
    cy.get('#task-title-error[role="alert"]', { timeout: 4000 }).should('contain.text', 'Title too long');
  });
});