describe('Add Task & View Pending', () => {
  it('adds task and shows in pending list ordered', () => {
    cy.visit('/');
    // Add tasks out of order to test sorting
    cy.get('#task-title').type('Low priority');
    cy.get('#task-priority').select('Low');
    cy.get('button[type="submit"]').click();

    cy.get('#task-title').type('High earlier');
    cy.get('#task-priority').select('High');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^15$/).click(); // Pick date 15
    cy.get('button[type="submit"]').click();

    cy.get('#task-title').type('High later');
    cy.get('#task-priority').select('High');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^25$/).click(); // Pick date 25
    cy.get('button[type="submit"]').click();

    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        expect(titles).to.deep.equal(['High earlier', 'High later', 'Low priority']);
      });
  });
  it('shows empty state when no pending tasks', () => {
    cy.visit('/');
    cy.contains(/No pending tasks/i).should('exist');
  });
});
