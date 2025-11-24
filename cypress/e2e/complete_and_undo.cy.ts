describe('Complete and Undo', () => {
  it('completes a task then undoes', () => {
    cy.visit('/');
    cy.get('#task-title').type('Task to complete');
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findByRole('button', { name: /Mark complete/i }).click();
    });
    cy.findByRole('list', { name: /completed tasks/i }).should('contain.text', 'Task to complete');
    cy.findByRole('list', { name: /completed tasks/i }).within(() => {
      cy.findByRole('button', { name: /Undo completion/i }).click();
    });
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Task to complete');
  });
});
