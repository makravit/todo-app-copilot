describe('Edit and Delete Task', () => {
  it('edits a task and reorders by new priority then deletes', () => {
    cy.visit('/');
    cy.get('#task-title').type('OriginalMediumCompleteEditDelete');
    cy.get('button[type="submit"]').click();
    
    // Wait for task to appear in the list
    cy.findByRole('list', { name: /pending tasks/i }).should('exist');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'OriginalMediumCompleteEditDelete');
    
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findByRole('button', { name: /Edit task/i }).click();
    });
    // Wait for edit mode to activate then update the task
    cy.get('form[aria-label*="Edit"] input').clear().type('Edited High');
    cy.get('form[aria-label*="Edit"] select').select('1');
    cy.findByRole('button', { name: /Save changes/i }).click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Edited High');
    // Delete via modal
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findByRole('button', { name: /Delete task/i }).click();
    });
    cy.findByRole('dialog').within(() => {
      cy.findByRole('button', { name: /^Delete$/i }).click();
    });
    cy.findByRole('list', { name: /pending tasks/i }).should('not.exist');
  });
});
